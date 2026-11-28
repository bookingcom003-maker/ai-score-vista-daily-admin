
import { useEffect, useState } from 'react'
import { createClient } from '@supabase/supabase-js'
import './style.css'

const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL || 'https://placeholder.supabase.co',
  import.meta.env.VITE_SUPABASE_ANON_KEY || 'placeholder-key'
)

const emptyForm = () => ({
  match_date: new Date().toLocaleDateString('en-CA'),
  match_number: '1',
  league: '',
  home_team: '',
  away_team: '',
  kickoff_time: '',
  market_type: 'Match Result',
  prediction_selection: '',
  analysis: '',
  predicted_home_score: '',
  predicted_away_score: '',
  home_form: ['', '', '', '', ''],
  away_form: ['', '', '', '', '']
})

function App() {
  const [session, setSession] = useState(null)
  const [isAdmin, setIsAdmin] = useState(false)
  const [recoveryMode, setRecoveryMode] = useState(false)
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [email, setEmail] = useState('booking.com003@gmail.com')
  const [password, setPassword] = useState('')
  const [form, setForm] = useState(emptyForm())
  const [predictions, setPredictions] = useState([])
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)

  async function verifyAdmin(userSession) {
    if (!userSession) {
      setIsAdmin(false)
      setPredictions([])
      return
    }

    const { data, error } = await supabase.rpc(
      'is_daily_analysis_admin'
    )

    if (error) {
      setMessage('Admin verification failed: ' + error.message)
      setIsAdmin(false)
      return
    }

    setIsAdmin(data === true)

    if (data === true) {
      await loadPredictions()
    } else {
      setMessage('This account does not have Daily Analysis admin access.')
    }
  }

  useEffect(() => {
    let mounted = true

    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return
      setSession(data.session)
      if (data.session) verifyAdmin(data.session)
      setLoading(false)
    })

    const { data: listener } = supabase.auth.onAuthStateChange(
      (event, newSession) => {
        if (!mounted) return

        setSession(newSession)

        if (event === 'PASSWORD_RECOVERY') {
          setRecoveryMode(true)
          setMessage('Enter and confirm your new password below.')
        }

        if (!newSession) {
          setIsAdmin(false)
          setPredictions([])
          setRecoveryMode(false)
        } else {
          setTimeout(() => {
            if (mounted) verifyAdmin(newSession)
          }, 0)
        }
      }
    )

    return () => {
      mounted = false
      listener.subscription.unsubscribe()
    }
  }, [])

  async function login(e) {
    e.preventDefault()
    setBusy(true)
    setMessage('')

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password
    })

    if (error) setMessage(error.message)
    setBusy(false)
  }

  async function resetPassword(e) {
    e.preventDefault()
    setMessage('')

    if (newPassword.length < 8) {
      setMessage('Your password must contain at least 8 characters.')
      return
    }

    if (newPassword !== confirmPassword) {
      setMessage('The two passwords do not match.')
      return
    }

    setBusy(true)

    const { error } = await supabase.auth.updateUser({
      password: newPassword
    })

    if (error) {
      setMessage('Password update failed: ' + error.message)
    } else {
      setNewPassword('')
      setConfirmPassword('')
      setRecoveryMode(false)
      setMessage('Your password has been updated successfully.')
    }

    setBusy(false)
  }

  async function logout() {
    await supabase.auth.signOut()
    setSession(null)
    setIsAdmin(false)
    setPredictions([])
    setRecoveryMode(false)
  }

  async function loadPredictions() {
    const { data, error } = await supabase
      .from('daily_predictions')
      .select('*')
      .order('match_date', { ascending: false })
      .order('match_number', { ascending: true })

    if (error) {
      setMessage('Could not load predictions: ' + error.message)
      return
    }

    setPredictions(data || [])
  }

  function changeField(field, value) {
    setForm(previous => ({ ...previous, [field]: value }))
  }

  function changeFormResult(team, index, value) {
    setForm(previous => {
      const updated = [...previous[team]]
      updated[index] = value
      return { ...previous, [team]: updated }
    })
  }

  async function postPrediction(e) {
    e.preventDefault()
    setMessage('')

    if (!form.market_type.trim() || !form.prediction_selection.trim()) {
      setMessage('Enter the prediction market and selection.')
      return
    }

    if (
      form.home_form.some(result => !result) ||
      form.away_form.some(result => !result)
    ) {
      setMessage('Please select all five results for both teams.')
      return
    }

    const isCorrectScore =
      form.market_type.trim().toLowerCase() === 'correct score'

    if (
      isCorrectScore &&
      (
        form.predicted_home_score === '' ||
        form.predicted_away_score === '' ||
        Number(form.predicted_home_score) < 0 ||
        Number(form.predicted_away_score) < 0
      )
    ) {
      setMessage('Enter both predicted scores for Correct Score.')
      return
    }

    setBusy(true)

    const payload = {
      match_date: form.match_date,
      match_number: Number(form.match_number),
      league: form.league,
      home_team: form.home_team,
      away_team: form.away_team,
      kickoff_time: form.kickoff_time || null,
      market_type: form.market_type.trim(),
      prediction_selection: form.prediction_selection.trim(),
      analysis: form.analysis.trim() || null,
      predicted_home_score: isCorrectScore
        ? Number(form.predicted_home_score)
        : null,
      predicted_away_score: isCorrectScore
        ? Number(form.predicted_away_score)
        : null,
      home_form: form.home_form,
      away_form: form.away_form,
      status: 'PENDING'
    }

    const { error } = await supabase
      .from('daily_predictions')
      .insert(payload)

    if (error) {
      setMessage('Posting failed: ' + error.message)
    } else {
      setMessage('Prediction posted successfully!')
      setForm(emptyForm())
      await loadPredictions()
    }

    setBusy(false)
  }

  async function updateResult(match) {
    const homeScore = document.getElementById(
      'home-' + match.id
    )?.value

    const awayScore = document.getElementById(
      'away-' + match.id
    )?.value

    const status = document.getElementById(
      'status-' + match.id
    )?.value

    const oneScoreEntered =
      (homeScore !== '' && homeScore != null) !==
      (awayScore !== '' && awayScore != null)

    if (oneScoreEntered) {
      setMessage('Enter both final scores, or leave both blank.')
      return
    }

    setBusy(true)

    const hasFinalScore =
      homeScore !== '' && homeScore != null &&
      awayScore !== '' && awayScore != null

    const { error } = await supabase
      .from('daily_predictions')
      .update({
        final_home_score: hasFinalScore ? Number(homeScore) : null,
        final_away_score: hasFinalScore ? Number(awayScore) : null,
        status
      })
      .eq('id', match.id)

    setMessage(error ? 'Update failed: ' + error.message : 'Prediction result updated!')

    if (!error) await loadPredictions()

    setBusy(false)
  }

  if (loading) {
    return <div className="loading">Loading AI SCORE VISTA...</div>
  }

  if (recoveryMode) {
    return (
      <main className="login-page">
        <div className="login-card">
          <div className="brand-icon">⚽</div>
          <h1>AI SCORE VISTA</h1>
          <p>SET YOUR NEW PASSWORD</p>

          <form onSubmit={resetPassword}>
            <label>New Password</label>
            <input
              type="password"
              value={newPassword}
              onChange={e => setNewPassword(e.target.value)}
              placeholder="Enter new password"
              minLength="8"
              required
            />

            <label>Confirm New Password</label>
            <input
              type="password"
              value={confirmPassword}
              onChange={e => setConfirmPassword(e.target.value)}
              placeholder="Confirm new password"
              minLength="8"
              required
            />

            <button disabled={busy}>
              {busy ? 'Updating password...' : 'UPDATE PASSWORD'}
            </button>
          </form>

          {message && <p className="message">{message}</p>}
        </div>
      </main>
    )
  }

  if (!session) {
    return (
      <main className="login-page">
        <div className="login-card">
          <div className="brand-icon">⚽</div>
          <h1>AI SCORE VISTA</h1>
          <p>Daily Analysis Administration</p>

          <form onSubmit={login}>
            <label>Email address</label>
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
            />

            <label>Password</label>
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
            />

            <button disabled={busy}>
              {busy ? 'Signing in...' : 'ADMIN SIGN IN'}
            </button>
          </form>

          {message && <p className="message">{message}</p>}
        </div>
      </main>
    )
  }

  if (!isAdmin) {
    return (
      <main className="login-page">
        <div className="login-card">
          <h2>Checking administrator access...</h2>
          {message && <p className="message">{message}</p>}
          <button onClick={logout}>SIGN OUT</button>
        </div>
      </main>
    )
  }

  const isCorrectScore =
    form.market_type.trim().toLowerCase() === 'correct score'

  return (
    <main className="dashboard">
      <header className="topbar">
        <div>
          <h1>AI SCORE VISTA</h1>
          <p>DAILY ANALYSIS ADMIN DASHBOARD</p>
        </div>
        <button className="logout" onClick={logout}>Sign Out</button>
      </header>

      <section className="welcome">
        <h2>Welcome, Administrator</h2>
        <p>Manage football markets, daily predictions, H2H performance and results.</p>
      </section>

      {message && <div className="message">{message}</div>}

      <section className="panel">
        <h2>Post Daily Prediction</h2>
        <p className="hint">You can post a maximum of three matches per day.</p>

        <form onSubmit={postPrediction} className="prediction-form">
          <div className="form-grid">
            <div>
              <label>Match date</label>
              <input
                type="date"
                value={form.match_date}
                onChange={e => changeField('match_date', e.target.value)}
                required
              />
            </div>

            <div>
              <label>Match number</label>
              <select
                value={form.match_number}
                onChange={e => changeField('match_number', e.target.value)}
              >
                <option value="1">Match 1</option>
                <option value="2">Match 2</option>
                <option value="3">Match 3</option>
              </select>
            </div>

            <div>
              <label>League</label>
              <input
                value={form.league}
                onChange={e => changeField('league', e.target.value)}
                placeholder="e.g. Premier League"
                required
              />
            </div>

            <div>
              <label>Kickoff time</label>
              <input
                type="time"
                value={form.kickoff_time}
                onChange={e => changeField('kickoff_time', e.target.value)}
              />
            </div>

            <div>
              <label>Home team</label>
              <input
                value={form.home_team}
                onChange={e => changeField('home_team', e.target.value)}
                placeholder="Home team"
                required
              />
            </div>

            <div>
              <label>Away team</label>
              <input
                value={form.away_team}
                onChange={e => changeField('away_team', e.target.value)}
                placeholder="Away team"
                required
              />
            </div>
          </div>

          <h3>Prediction Market</h3>

          <div className="form-grid">
            <div>
              <label>Market type</label>
              <input
                value={form.market_type}
                onChange={e => changeField('market_type', e.target.value)}
                placeholder="e.g. Both Teams to Score"
                list="market-suggestions"
                required
              />

              <datalist id="market-suggestions">
                <option value="Match Result" />
                <option value="Double Chance" />
                <option value="Over/Under Goals" />
                <option value="Both Teams to Score" />
                <option value="Correct Score" />
                <option value="Half-Time Result" />
                <option value="Half-Time/Full-Time" />
                <option value="Total Goals" />
                <option value="Corners" />
                <option value="Cards" />
                <option value="Team Goals" />
              </datalist>
            </div>

            <div>
              <label>Prediction selection</label>
              <input
                value={form.prediction_selection}
                onChange={e => changeField('prediction_selection', e.target.value)}
                placeholder="e.g. Over 2.5, Yes, Home Win"
                required
              />
            </div>
          </div>

          {isCorrectScore && (
            <>
              <h3>Correct Score Prediction</h3>
              <div className="form-grid">
                <div>
                  <label>Predicted home score</label>
                  <input
                    type="number"
                    min="0"
                    value={form.predicted_home_score}
                    onChange={e => changeField('predicted_home_score', e.target.value)}
                    required
                  />
                </div>

                <div>
                  <label>Predicted away score</label>
                  <input
                    type="number"
                    min="0"
                    value={form.predicted_away_score}
                    onChange={e => changeField('predicted_away_score', e.target.value)}
                    required
                  />
                </div>
              </div>
            </>
          )}

          <div>
            <label>Optional match analysis</label>
            <textarea
              value={form.analysis}
              onChange={e => changeField('analysis', e.target.value)}
              placeholder="Enter your analysis or reason for this prediction..."
              rows="3"
            />
          </div>

          <h3>Home Team – Last 5 Results</h3>
          <div className="form-grid">
            {form.home_form.map((result, index) => (
              <div key={index}>
                <label>Match {index + 1}</label>
                <select
                  value={result}
                  onChange={e => changeFormResult('home_form', index, e.target.value)}
                  required
                >
                  <option value="" disabled>Select result</option>
                  <option value="W">W – Win</option>
                  <option value="L">L – Lost</option>
                  <option value="D">D – Draw</option>
                </select>
              </div>
            ))}
          </div>

          <h3>Away Team – Last 5 Results</h3>
          <div className="form-grid">
            {form.away_form.map((result, index) => (
              <div key={index}>
                <label>Match {index + 1}</label>
                <select
                  value={result}
                  onChange={e => changeFormResult('away_form', index, e.target.value)}
                  required
                >
                  <option value="" disabled>Select result</option>
                  <option value="W">W – Win</option>
                  <option value="L">L – Lost</option>
                  <option value="D">D – Draw</option>
                </select>
              </div>
            ))}
          </div>

          <button className="submit-button" disabled={busy}>
            {busy ? 'Posting...' : 'PUBLISH PREDICTION'}
          </button>
        </form>
      </section>

      <section className="panel">
        <div className="section-heading">
          <div>
            <h2>Prediction History</h2>
            <p className="hint">Recent seven days and older records for administrators.</p>
          </div>
          <button className="refresh" onClick={loadPredictions}>Refresh</button>
        </div>

        {predictions.length === 0 && <p>No predictions posted yet.</p>}

        {predictions.map(match => (
          <article className="match-card" key={match.id}>
            <div className="match-heading">
              <span>{match.league}</span>
              <span>{match.match_date} · Match {match.match_number}</span>
            </div>

            <h3>{match.home_team} vs {match.away_team}</h3>

            <p className="score">
              Market: {match.market_type || 'Correct Score'}
            </p>

            <p className="score">
              Selection: {match.prediction_selection ||
                `${match.predicted_home_score} - ${match.predicted_away_score}`}
            </p>

            {match.analysis && <p>{match.analysis}</p>}

            <div className="history-forms">
              <div>
                <small>{match.home_team}</small>
                <div className="result-row">
                  {(match.home_form || []).map((r, i) => (
                    <span className={'result ' + r} key={i}>{r}</span>
                  ))}
                </div>
              </div>

              <div>
                <small>{match.away_team}</small>
                <div className="result-row">
                  {(match.away_form || []).map((r, i) => (
                    <span className={'result ' + r} key={i}>{r}</span>
                  ))}
                </div>
              </div>
            </div>

            <p className="status-line">
              Status: <strong className={'status ' + match.status}>
                {match.status}
              </strong>

              {match.final_home_score !== null &&
                match.final_home_score !== undefined &&
                <> · Final score: {match.final_home_score} - {match.final_away_score}</>}
            </p>

            <div className="result-editor">
              <input
                id={'home-' + match.id}
                type="number"
                min="0"
                placeholder="Final home score (optional)"
              />

              <input
                id={'away-' + match.id}
                type="number"
                min="0"
                placeholder="Final away score (optional)"
              />

              <select id={'status-' + match.id} defaultValue={match.status}>
                <option value="PENDING">PENDING</option>
                <option value="WON">WON</option>
                <option value="LOST">LOST</option>
                <option value="VOID">VOID</option>
              </select>

              <button onClick={() => updateResult(match)} disabled={busy}>
                Update Result
              </button>
            </div>
          </article>
        ))}
      </section>
    </main>
  )
}

export default App
