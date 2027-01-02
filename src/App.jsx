
import { useEffect, useState } from 'react'
import { Capacitor } from '@capacitor/core'
import { createClient } from '@supabase/supabase-js'
import './style.css'

const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL || 'https://placeholder.supabase.co',
  import.meta.env.VITE_SUPABASE_ANON_KEY || 'placeholder-key'
)

const today = () => {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Africa/Lagos',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).formatToParts(new Date())

  const values = {}
  parts.forEach(part => {
    values[part.type] = part.value
  })

  return `${values.year}-${values.month}-${values.day}`
}

const getSevenDaysAgo = () => {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Africa/Lagos',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).formatToParts(new Date())
  const values = Object.fromEntries(parts.map(part => [part.type, part.value]))
  const lagosToday = new Date(Date.UTC(Number(values.year), Number(values.month) - 1, Number(values.day)))
  lagosToday.setUTCDate(lagosToday.getUTCDate() - 6)
  return lagosToday.toISOString().slice(0, 10)
}

const getOneMonthAgo = () => {
  const date = new Date()
  const day = date.getDate()

  date.setDate(1)
  date.setMonth(date.getMonth() - 1)

  const lastDayOfPreviousMonth = new Date(
    date.getFullYear(),
    date.getMonth() + 1,
    0
  ).getDate()

  date.setDate(Math.min(day, lastDayOfPreviousMonth))

  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Africa/Lagos',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).formatToParts(date)

  const values = {}
  parts.forEach(part => {
    values[part.type] = part.value
  })

  return `${values.year}-${values.month}-${values.day}`
}

const emptyForm = () => ({
  match_date: today(),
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

const emptyPremiumForm = () => ({
  match_date: today(),
  match_number: '1',
  league: '',
  home_team: '',
  away_team: '',
  kickoff_time: '',
  prediction_type: 'CORRECT_SCORE',
  prediction_selection: '',
  analysis: '',
  home_form: ['', '', '', '', ''],
  away_form: ['', '', '', '', '']
})

const oppositeResult = {
  W: 'L',
  L: 'W',
  D: 'D'
}

const settledStatuses = ['WON', 'LOST', 'VOID']

const NOTIFICATION_VAPID_PUBLIC_KEY = 'BByK3_igWDRIsDM80doSi-TtNhUTiFfcnvG39anqbgWBbHP6-epoLDeEGtCskzVpvR11_UXHVrkoGqHl59VojvI'

function urlBase64ToUint8Array(base64String) {
  const padding = '='.repeat((4 - base64String.length % 4) % 4)
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/')
  const raw = window.atob(base64)
  return Uint8Array.from([...raw].map(char => char.charCodeAt(0)))
}

function App() {
  const [session, setSession] = useState(null)
  const [profile, setProfile] = useState(null)

  const [isFullAdmin, setIsFullAdmin] = useState(false)
  const [statistics, setStatistics] = useState(null)
  const [playInstallStats, setPlayInstallStats] = useState(null)
const [statisticsLoading, setStatisticsLoading] = useState(false)
const [statisticsError, setStatisticsError] = useState('')
  const [showStatistics, setShowStatistics] = useState(false)
  const [notifications, setNotifications] = useState([])
const [notificationTitle, setNotificationTitle] = useState('')
const [notificationMessage, setNotificationMessage] = useState('')
const [notificationAlert, setNotificationAlert] = useState(null)
const [notificationError, setNotificationError] = useState('')
const [notificationAlertsEnabled, setNotificationAlertsEnabled] = useState(() => localStorage.getItem('aisv_notification_alerts') === 'enabled')
const [notificationPermission, setNotificationPermission] = useState(() => ('Notification' in window ? Notification.permission : 'unsupported'))
  const [isDailyAdmin, setIsDailyAdmin] = useState(false)
  const [adminMode, setAdminMode] = useState(false)

const [activePage, setActivePage] = useState(
  window.location.pathname === '/admin'
    ? 'admin'
    : window.location.pathname === '/delete-account'
    ? 'delete-account'
    : window.location.pathname === '/privacy-policy'
    ? 'privacy-policy'
    : 'home'
)

    const isAdminRoute = window.location.pathname === '/admin'
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [selectedSection, setSelectedSection] = useState('home')
const [loading, setLoading] = useState(true)
const [busy, setBusy] = useState(false)
const [refreshingSection, setRefreshingSection] = useState('')
const [showDeleteAccountConfirm, setShowDeleteAccountConfirm] = useState(false)

const [showSplash, setShowSplash] = useState(true)

useEffect(() => {
  const timer = setTimeout(() => {
    setShowSplash(false)
  }, 3000)

  return () => clearTimeout(timer)
}, [])

// Public Premium Analysis is rendered conditionally; scroll only after React has mounted it.
useEffect(() => {
  if (isAdminRoute || activePage !== 'premium') return

  const timer = window.setTimeout(() => {
    document.getElementById('premium-section')?.scrollIntoView({
      behavior: 'smooth',
      block: 'start'
    })
  }, 80)

  return () => window.clearTimeout(timer)
}, [activePage, isAdminRoute])

const [message, setMessage] = useState('')
const [authMode, setAuthMode] = useState('login')
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmationEmail, setConfirmationEmail] = useState('')
  const [confirmationMode, setConfirmationMode] = useState(false)

  const [recoveryMode, setRecoveryMode] = useState(false)
  const [newPassword, setNewPassword] = useState('')
  useEffect(() => {
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker
      .register('/sw.js')
      .then((registration) => {
        console.log('Push notification service worker registered:', registration.scope)
      })
      .catch((error) => {
        console.error('Service worker registration failed:', error)
      })
  }
}, [])
  const [confirmPassword, setConfirmPassword] = useState('')

  const [membershipPlan, setMembershipPlan] = useState('WEEKLY')
  const [membershipMessage, setMembershipMessage] = useState('')
  const [premiumRequest, setPremiumRequest] = useState(null)

  const [predictions, setPredictions] = useState([])
  const [dailyView, setDailyView] = useState('today')
  const [syncingDaily, setSyncingDaily] = useState(false)
  const [premiumPredictions, setPremiumPredictions] = useState([])
  const [premiumMemberPredictions, setPremiumMemberPredictions] = useState([])
  const [premiumRequests, setPremiumRequests] = useState([])
  const [nextPremiumAnalysisDate, setNextPremiumAnalysisDate] = useState('2027-01-02')
  const [savingPremiumSchedule, setSavingPremiumSchedule] = useState(false)

  const [form, setForm] = useState(emptyForm())
  const [premiumForm, setPremiumForm] = useState(emptyPremiumForm())

  // --------------------------------------------------
  // PROFILE AND ADMIN ACCESS
  // --------------------------------------------------

  async function loadProfile(userId) {
    if (!userId) {
      setProfile(null)
      setPremiumRequest(null)
      return
    }

    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('user_id', userId)
      .maybeSingle()

    if (error) {
      setMessage('Could not load your profile: ' + error.message)
      return
    }

    setProfile(data || null)

    const { data: requests, error: requestError } = await supabase
      .from('premium_requests')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(1)

    if (!requestError) {
      setPremiumRequest(requests?.[0] || null)
    }
  }

  async function checkAdminRoles(userSession) {
    if (!userSession) {
      setIsFullAdmin(false)
      setIsDailyAdmin(false)
      setAdminMode(false)
      return
    }

    const [fullAdminResult, dailyAdminResult] = await Promise.all([
      supabase.rpc('is_admin'),
      supabase.rpc('is_daily_analysis_admin')
    ])

    if (fullAdminResult.error) {
      setMessage(
        'Administrator verification failed: ' +
        fullAdminResult.error.message
      )
    }

    if (dailyAdminResult.error) {
      setMessage(
        'Daily Analysis administrator verification failed: ' +
        dailyAdminResult.error.message
      )
    }

    const fullAdmin = fullAdminResult.data === true
    const dailyAdmin = dailyAdminResult.data === true

    setIsFullAdmin(fullAdmin)
    setIsDailyAdmin(dailyAdmin)

    if (!fullAdmin && !dailyAdmin) {
      setAdminMode(false)
    }

    if (fullAdmin || dailyAdmin) {
      await loadPredictions()
    }

    if (fullAdmin) {
      await Promise.all([
        loadPremiumPredictions(true),
        loadPremiumRequests(true)
      ])
    }
  }

  // --------------------------------------------------
  // AUTHENTICATION SESSION
  // --------------------------------------------------

  useEffect(() => {
    let mounted = true
    async function trackAppVisit() {
      try {
        let visitorId = localStorage.getItem(
          'ai_score_vista_visitor_id'
        )

        if (!visitorId) {
          visitorId = crypto.randomUUID()

          localStorage.setItem(
            'ai_score_vista_visitor_id',
            visitorId
          )
        }

        const platform = Capacitor.isNativePlatform()
          ? Capacitor.getPlatform()
          : 'web'

        const { error } = await supabase.rpc(
          'track_app_visit',
          { p_visitor_id: visitorId, p_platform: platform }
        )

        if (error) {
          console.error('Visitor tracking error:', error)
        }
      } catch (error) {
        console.error('Visitor tracking error:', error)
      }
    }
async function initialise() {
  try {
    const { data, error } = await supabase.auth.getSession()

    if (!mounted) return

    if (error) {
      setMessage('Session error: ' + error.message)
    }

    const currentSession = data?.session || null
setSession(currentSession)

await trackAppVisit()

await Promise.all([
  loadPredictions(),
  loadPremiumPredictions(false),
  loadPremiumSchedule()
])
    if (currentSession?.user) {
      await Promise.all([
        loadProfile(currentSession.user.id),
        checkAdminRoles(currentSession)
      ])
    }
  } catch (error) {
    console.error('AI SCORE VISTA initialization error:', error)
    setMessage(
      'Initialization error: ' +
      (error?.message || String(error))
    )
  } finally {
    if (mounted) setLoading(false)
  }
}

initialise()

    const { data: listener } = supabase.auth.onAuthStateChange(
      (event, newSession) => {
        if (!mounted) return

        setSession(newSession)

        if (event === 'PASSWORD_RECOVERY') {
          setRecoveryMode(true)
          setMessage('Enter and confirm your new password below.')
        }

        if (!newSession) {
          setProfile(null)
          setPremiumRequest(null)
          setIsFullAdmin(false)
          setIsDailyAdmin(false)
          setAdminMode(false)
          setPredictions([])
          setPremiumPredictions([])
          setPremiumMemberPredictions([])
          setPremiumRequests([])
          setRecoveryMode(false)
        } else {
          setTimeout(() => {
            if (!mounted) return
trackAppVisit()
            loadProfile(newSession.user.id)
            checkAdminRoles(newSession)
          }, 0)
        }
      }
    )

    return () => {
      mounted = false
      listener.subscription.unsubscribe()
    }
  }, [])

function playNotificationSound() {
  if (!notificationAlertsEnabled) return
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext
    if (!AudioContextClass) return
    const audio = new AudioContextClass()
    const oscillator = audio.createOscillator()
    const gain = audio.createGain()
    oscillator.type = 'sine'
    oscillator.frequency.setValueAtTime(880, audio.currentTime)
    oscillator.frequency.setValueAtTime(660, audio.currentTime + 0.14)
    gain.gain.setValueAtTime(0.0001, audio.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.16, audio.currentTime + 0.025)
    gain.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + 0.34)
    oscillator.connect(gain)
    gain.connect(audio.destination)
    oscillator.start()
    oscillator.stop(audio.currentTime + 0.36)
    oscillator.onended = () => audio.close()
  } catch (error) {
    console.warn('Notification sound could not play:', error)
  }
}

async function enableNotificationAlerts() {
  setNotificationError('')
  if (!('Notification' in window)) {
    setNotificationError('This browser does not support desktop notifications.')
    return
  }
  try {
    const permission = Notification.permission === 'default'
      ? await Notification.requestPermission()
      : Notification.permission
    setNotificationPermission(permission)
    if (permission !== 'granted') {
      setNotificationError('Please allow notifications for AI SCORE VISTA in your browser settings.')
      return
    }
    localStorage.setItem('aisv_notification_alerts', 'enabled')
    setNotificationAlertsEnabled(true)

    let pushReady = false
    if ('serviceWorker' in navigator && 'PushManager' in window) {
      try {
        const registration = await navigator.serviceWorker.register('/sw.js')
        const existing = await registration.pushManager.getSubscription()
        const subscription = existing || await registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlBase64ToUint8Array(NOTIFICATION_VAPID_PUBLIC_KEY)
        })
        const subscriptionJson = subscription.toJSON()
        const { error: saveError } = await supabase
          .from('notification_push_subscriptions')
          .insert({
            endpoint: subscription.endpoint,
            p256dh: subscriptionJson.keys?.p256dh,
            auth: subscriptionJson.keys?.auth,
            user_id: session?.user?.id || null
          })
        if (saveError && saveError.code !== '23505') throw saveError
        pushReady = true
      } catch (pushError) {
        console.error('Background push registration failed:', pushError)
        setNotificationError('Sound alerts are enabled, but background delivery could not be registered on this device. Check browser notification and site permissions.')
      }
    }

    // A short preview unlocks audio playback following this user gesture.
    const AudioContextClass = window.AudioContext || window.webkitAudioContext
    if (AudioContextClass) {
      const audio = new AudioContextClass()
      const oscillator = audio.createOscillator()
      const gain = audio.createGain()
      oscillator.frequency.value = 660
      gain.gain.value = 0.08
      oscillator.connect(gain)
      gain.connect(audio.destination)
      oscillator.start()
      oscillator.stop(audio.currentTime + 0.12)
      oscillator.onended = () => audio.close()
    }
    if (pushReady) {
      setNotificationError('Sound and background push notifications are enabled on this device.')
    } else if (!('PushManager' in window)) {
      setNotificationError('Sound alerts are enabled. This browser does not support background push notifications.')
    }
  } catch (error) {
    setNotificationError(error?.message || 'Could not enable notification alerts.')
  }
}

useEffect(() => {
  let mounted = true

  async function loadNotifications() {
    const cutoff = new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString()
    const { data, error } = await supabase
      .from('notifications')
      .select('id, title, message, created_at')
      .gte('created_at', cutoff)
      .order('created_at', { ascending: false })
      .limit(50)

    if (!mounted) return

    if (error) {
      console.error('Notification loading error:', error)
      setNotificationError(error.message)
      return
    }

    setNotifications(data || [])
  }

  loadNotifications()

  const channel = supabase
    .channel('public-notifications')
    .on(
      'postgres_changes',
      {
        event: 'INSERT',
        schema: 'public',
        table: 'notifications'
      },
      async (payload) => {
        if (!mounted) return
        const newNotification = payload.new
        if (new Date(newNotification.created_at).getTime() < Date.now() - 48 * 60 * 60 * 1000) return

        setNotifications((current) =>
          [newNotification, ...current.filter(item => item.id !== newNotification.id)].slice(0, 50)
        )
        setNotificationAlert(newNotification)
        playNotificationSound()

        if (document.visibilityState !== 'visible' && 'Notification' in window && Notification.permission === 'granted') {
          try {
            const registration = await navigator.serviceWorker?.ready
            if (registration) {
              await registration.showNotification(newNotification.title || 'AI SCORE VISTA', {
                body: newNotification.message,
                icon: '/icon-192.png',
                badge: '/icon-192.png',
                tag: `aisv-${newNotification.id}`,
                renotify: true,
                data: { url: '/?page=notifications' }
              })
            } else {
              new Notification(newNotification.title || 'AI SCORE VISTA', { body: newNotification.message })
            }
          } catch (error) {
            console.warn('Browser notification could not be displayed:', error)
          }
        }
      }
    )
    .subscribe((status) => {
      if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
        console.error('Notification realtime subscription status:', status)
      }
    })

  return () => {
    mounted = false
    supabase.removeChannel(channel)
  }
}, [notificationAlertsEnabled])


  // --------------------------------------------------
  // REGISTRATION WITH EMAIL CONFIRMATION LINK
  // --------------------------------------------------

  async function register(e) {
    e.preventDefault()
    setMessage('')

    if (!fullName.trim()) {
      setMessage('Please enter your full name.')
      return
    }

    if (password.length < 8) {
      setMessage('Your password must contain at least 8 characters.')
      return
    }

    setBusy(true)

    try {
      const normalizedEmail = email.trim().toLowerCase()
      const { data, error } = await supabase.auth.signUp({
        email: normalizedEmail,
        password,
        options: {
          emailRedirectTo: window.location.origin,
          data: {
            full_name: fullName.trim()
          }
        }
      })

      if (error) throw error

      setPassword('')
      if (data?.session) {
        setConfirmationMode(false)
        setAuthMode('login')
        setMessage('Your account has been created. You can now sign in.')
      } else {
        setConfirmationEmail(normalizedEmail)
        setConfirmationMode(true)
        setMessage('')
      }
    } catch (error) {
      setMessage('Registration failed: ' + (error?.message || 'Please try again.'))
    } finally {
      setBusy(false)
    }
  }

  async function resendConfirmationEmail() {
    if (!confirmationEmail) return
    setBusy(true)
    setMessage('')

    const { error } = await supabase.auth.resend({
      type: 'signup',
      email: confirmationEmail,
      options: {
        emailRedirectTo: window.location.origin
      }
    })

    setMessage(
      error
        ? 'We could not resend the confirmation email. Please try again shortly.'
        : 'A new AI SCORE VISTA confirmation email has been sent. Check your inbox and spam folder.'
    )
    setBusy(false)
  }

  // --------------------------------------------------
  // SIGN IN AND PASSWORD RECOVERY
  // --------------------------------------------------

  async function login(e) {
    e.preventDefault()
    setMessage('')
    setBusy(true)

    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password
    })

    if (error) {
      setMessage('Sign in failed: ' + error.message)
    } else {
      setPassword('')
      setMessage('Signed in successfully.')
    }

    setBusy(false)
  }

  async function sendPasswordRecovery() {
    setMessage('')

    if (!email.trim()) {
      setMessage('Enter your email address first.')
      return
    }

    setBusy(true)

    const { error } = await supabase.auth.resetPasswordForEmail(
      email.trim().toLowerCase(),
      {
        redirectTo: window.location.origin
      }
    )

    setMessage(
      error
        ? 'Could not send password recovery email: ' + error.message
        : 'Password recovery email sent. Open the email and follow the recovery link.'
    )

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
  

function deleteAccount() {
  setShowDeleteAccountConfirm(true)
}

async function confirmDeleteAccount() {
  setShowDeleteAccountConfirm(false)
  setBusy(true)
  setMessage('')

  try {
    const visitorId = localStorage.getItem(
      'ai_score_vista_visitor_id'
    )

    const { data, error } = await supabase.functions.invoke(
      'delete-account',
      {
        method: 'POST',
        body: {
          visitor_id: visitorId
        }
      }
    )

    if (error || !data?.success) {
      setMessage(
        'Account deletion failed: ' +
        (error?.message || data?.error || 'Please contact support.')
      )
      setBusy(false)
      return
    }

    // Clear the saved visitor ID only after successful deletion
    localStorage.removeItem('ai_score_vista_visitor_id')

    await supabase.auth.signOut({ scope: 'local' })

    setSession(null)
    setProfile(null)
    setPremiumRequest(null)
    setIsFullAdmin(false)
    setIsDailyAdmin(false)
    setAdminMode(false)
    setPredictions([])
    setPremiumPredictions([])
    setPremiumMemberPredictions([])
    setPremiumRequests([])
    setActivePage('home')
    setMessage('Your account and associated records have been permanently deleted.')

    if (window.location.pathname === '/admin') {
      window.location.assign('/')
    }
  } catch (error) {
    setMessage(
      'Account deletion failed: ' +
      (error?.message || 'Please contact support.')
    )
  } finally {
    setBusy(false)
  }
}

async function logout() {
  setBusy(true)

  const { error } = await supabase.auth.signOut()

  if (error) {
    setMessage('Sign out failed: ' + error.message)
    setBusy(false)
    return
  }

  setSession(null)
  setProfile(null)
  setPremiumRequest(null)
  setIsFullAdmin(false)
  setIsDailyAdmin(false)
  setAdminMode(false)
  setPredictions([])
  setPremiumPredictions([])
  setPremiumMemberPredictions([])
  setPremiumRequests([])
  setActivePage('home')
  setMessage('You have signed out.')

  setBusy(false)

  if (window.location.pathname === '/admin') {
    window.location.assign('/')
  }
}

  // --------------------------------------------------
  // DAILY ANALYSIS DATABASE
  // --------------------------------------------------

  async function runDailyAnalysisSync() {
    if (!isFullAdmin && !isDailyAdmin) {
      setMessage('You do not have permission to run Daily Analysis synchronization.')
      return
    }
    setSyncingDaily(true)
    setMessage('')
    try {
      const { data, error } = await supabase.functions.invoke('daily-analysis-sync', { method: 'POST' })
      if (error) throw error
      if (!data?.success) throw new Error(data?.error || 'Daily Analysis synchronization did not complete.')
      await loadPredictions()
      setMessage(`API-Football sync complete: ${data.inserted} new picks, ${data.updated} fixture updates, ${data.settled} settlements. ${data.skipped} fixtures skipped.`)
    } catch (error) {
      setMessage('Daily Analysis sync failed: ' + (error?.message || 'Please check Supabase function logs.'))
    } finally {
      setSyncingDaily(false)
    }
  }

  async function loadPredictions() {
    const { data, error } = await supabase
      .from('daily_predictions')
      .select('*')
      .order('match_date', { ascending: false })
      .order('match_number', { ascending: true })

    if (error) {
      setMessage('Could not load Daily Analysis: ' + error.message)
      return false
    }

    setPredictions(data || [])
    return true
  }

async function refreshSection(sectionKey, loaders, successMessage) {
  if (refreshingSection) return
  setRefreshingSection(sectionKey)
  setMessage('')
  try {
    const results = await Promise.all(loaders.map(loader => loader()))
    if (results.every(result => result !== false)) setMessage(successMessage)
  } catch (error) {
    setMessage('Refresh failed: ' + (error?.message || 'Please try again.'))
  } finally {
    setRefreshingSection('')
  }
}
async function loadStatistics() {
  setStatisticsLoading(true)
  setStatisticsError('')

  try {
    const { data, error } = await supabase.rpc(
      'get_app_statistics'
    )

    if (error) throw error

    setStatistics(data)
    const { data: installData, error: installError } = await supabase.rpc('get_play_store_install_statistics')
    if (installError) throw installError
    setPlayInstallStats(installData)
    return true
  } catch (error) {
    console.error('Statistics loading error:', error)
    setStatisticsError(error.message)
    return false
  } finally {
    setStatisticsLoading(false)
  }
}

async function syncPlayStoreReports() {
  if (!isFullAdmin) {
    setStatisticsError('Only the full administrator can synchronize Google Play reports.')
    return
  }
  setStatisticsLoading(true)
  setStatisticsError('')
  try {
    const { data, error } = await supabase.functions.invoke('sync-play-store-installs', {
      method: 'POST'
    })
    if (error) {
      let detail = error.message
      try {
        const responseBody = await error.context.json()
        detail = responseBody.message || responseBody.error || detail
        if (responseBody.missing?.length) detail += ' Missing setup: ' + responseBody.missing.join(', ')
      } catch {}
      throw new Error(detail)
    }
    if (!data?.success) {
      const missing = data?.missing?.length ? ' Missing setup: ' + data.missing.join(', ') : ''
      throw new Error((data?.message || data?.error || 'Google Play report synchronization failed.') + missing)
    }
    await loadStatistics()
    setMessage(data.message || `Google Play reports synchronized: ${data.imported || 0} report days imported.`)
  } catch (error) {
    setStatisticsError(error?.message || 'Google Play report synchronization failed.')
  } finally {
    setStatisticsLoading(false)
  }
}

async function sendNotification(e) {
  e.preventDefault()

  setNotificationError('')
  setMessage('')

  if (!isFullAdmin) {
    setNotificationError('Only the full administrator can send notifications.')
    return
  }

  if (!notificationTitle.trim() || !notificationMessage.trim()) {
    setNotificationError('Enter both a notification title and message.')
    return
  }

  setBusy(true)

  try {
    const { data, error } = await supabase
      .from('notifications')
      .insert({
        title: notificationTitle.trim(),
        message: notificationMessage.trim(),
        created_by: session?.user?.id || null
      })
      .select()
      .single()

    if (error) throw error

    setNotifications(current => [
      data,
      ...current.filter(item => item.id !== data.id)
    ])

    const { error: pushError } = await supabase.functions.invoke('send-notification-push', {
      body: { notification_id: data.id }
    })
    if (pushError) {
      console.error('Background push delivery error:', pushError)
      setNotificationError('The announcement was saved and sent to online users, but background push delivery could not be confirmed.')
    }

    setNotificationTitle('')
    setNotificationMessage('')
    setMessage('Notification sent successfully.')
  } catch (error) {
    console.error('Notification error:', error)
    setNotificationError(error.message)
  } finally {
    setBusy(false)
  }
}
  function changeField(field, value) {
    setForm(previous => ({
      ...previous,
      [field]: value
    }))
  }

  function changeFormResult(team, index, value) {
    setForm(previous => {
      const updated = [...previous[team]]
      updated[index] = value

      return {
        ...previous,
        [team]: updated
      }
    })
  }

  async function postPrediction(e) {
    e.preventDefault()
    setMessage('')

    if (!isFullAdmin && !isDailyAdmin) {
      setMessage('You do not have permission to post Daily Analysis.')
      return
    }

    const matchNumber = Number(form.match_number)

    if (!form.match_date) {
      setMessage('Please select the match date.')
      return
    }

    if (![1, 2, 3, 4, 5].includes(matchNumber)) {
      setMessage('Daily Analysis allows Match 1 to Match 5.')
      return
    }

    if (!form.market_type.trim() || !form.prediction_selection.trim()) {
      setMessage('Enter the prediction market and selection.')
      return
    }

    if (
      !form.league.trim() ||
      !form.home_team.trim() ||
      !form.away_team.trim()
    ) {
      setMessage('Enter the league and both team names.')
      return
    }

    if (
      form.home_team.trim().toLowerCase() ===
      form.away_team.trim().toLowerCase()
    ) {
      setMessage('Home team and away team cannot be the same.')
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
        !Number.isInteger(Number(form.predicted_home_score)) ||
        !Number.isInteger(Number(form.predicted_away_score)) ||
        Number(form.predicted_home_score) < 0 ||
        Number(form.predicted_away_score) < 0
      )
    ) {
      setMessage('Enter both valid predicted scores for Correct Score.')
      return
    }

    setBusy(true)

    // Check the existing daily count before inserting.
    const { count, error: countError } = await supabase
      .from('daily_predictions')
      .select('id', { count: 'exact', head: true })
       .eq('match_date', form.match_date)

    if (countError) {
      setMessage('Could not verify the daily prediction limit: ' + countError.message)
      setBusy(false)
      return
    }

    if (count >= 5) {
      setMessage('The five manual Daily Analysis slots for this date have already been used.')
      setBusy(false)
      return
    }

    const { data: existingMatch, error: existingError } = await supabase
      .from('daily_predictions')
      .select('id')
      .eq('match_date', form.match_date)
      .eq('match_number', matchNumber)
      .maybeSingle()

    if (existingError) {
      setMessage('Could not check the selected match number: ' + existingError.message)
      setBusy(false)
      return
    }

    if (existingMatch) {
      setMessage('This match number has already been used for this date. Choose another match number.')
      setBusy(false)
      return
    }

    const payload = {
      match_date: form.match_date,
      match_number: matchNumber,
      league: form.league.trim(),
      home_team: form.home_team.trim(),
      away_team: form.away_team.trim(),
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
      if (error.code === '23505') {
        setMessage('This match number has already been used for this date.')
      } else {
        setMessage('Daily Analysis posting failed: ' + error.message)
      }
    } else {
      setMessage('Daily Analysis prediction posted successfully!')
      setForm(emptyForm())
      await loadPredictions()
    }

    setBusy(false)
  }

  async function updateResult(match) {
    if (!isFullAdmin && !isDailyAdmin) {
      setMessage('You do not have permission to update Daily Analysis results.')
      return
    }

    const homeScore = document.getElementById('home-' + match.id)?.value
    const awayScore = document.getElementById('away-' + match.id)?.value
    const status = document.getElementById('status-' + match.id)?.value

    const oneScoreEntered =
      (homeScore !== '' && homeScore != null) !==
      (awayScore !== '' && awayScore != null)

    if (oneScoreEntered) {
      setMessage('Enter both final scores, or leave both blank.')
      return
    }

    const hasFinalScore =
      homeScore !== '' && homeScore != null &&
      awayScore !== '' && awayScore != null

    if (
      hasFinalScore &&
      (
        !Number.isInteger(Number(homeScore)) ||
        !Number.isInteger(Number(awayScore)) ||
        Number(homeScore) < 0 ||
        Number(awayScore) < 0
      )
    ) {
      setMessage('Final scores must be valid non-negative whole numbers.')
      return
    }

    setBusy(true)

    const { error } = await supabase
      .from('daily_predictions')
      .update({
        final_home_score: hasFinalScore ? Number(homeScore) : null,
        final_away_score: hasFinalScore ? Number(awayScore) : null,
        status
      })
      .eq('id', match.id)

    setMessage(
      error
        ? 'Daily Analysis update failed: ' + error.message
        : 'Daily Analysis result updated!'
    )

    if (!error) await loadPredictions()

    setBusy(false)
  }

  // --------------------------------------------------
  // PREMIUM PREDICTIONS DATABASE
  // --------------------------------------------------

  async function loadPremiumSchedule() {
    const { data, error } = await supabase.from('app_public_settings').select('setting_value').eq('setting_key', 'next_premium_analysis_date').maybeSingle()
    if (error) { setMessage('Could not load the next Premium Analysis date: ' + error.message); return false }
    if (data?.setting_value) setNextPremiumAnalysisDate(data.setting_value)
    return true
  }

  async function savePremiumSchedule() {
    if (!isFullAdmin || !nextPremiumAnalysisDate) return
    setSavingPremiumSchedule(true)
    setMessage('')
    const { error } = await supabase.from('app_public_settings').upsert({ setting_key: 'next_premium_analysis_date', setting_value: nextPremiumAnalysisDate, updated_at: new Date().toISOString(), updated_by: session?.user?.id }, { onConflict: 'setting_key' })
    if (error) setMessage('Could not save the Premium Analysis date: ' + error.message)
    else setMessage('Next Premium Analysis date updated successfully.')
    setSavingPremiumSchedule(false)
  }
  async function loadPremiumPredictions(forAdmin = false) {
    let query = supabase
      .from('premium_predictions')
      .select('*')
      .order('match_date', { ascending: false })
      .order('match_number', { ascending: true })

    if (!forAdmin) {
      query = query
        .in('status', settledStatuses)
        .lte('match_date', today())
    }

    const { data, error } = await query

    if (error) {
      setMessage('Could not load Premium predictions: ' + error.message)
      return false
    }

    setPremiumPredictions(data || [])
    return true
  }

  // Approved members need a separate query for current pending predictions.
  async function loadPremiumMemberPredictions() {
    if (!session?.user || !isPremiumMember) {
      setPremiumMemberPredictions([])
      return
    }

    const { data, error } = await supabase
      .from('premium_predictions')
      .select('*')
      .eq('status', 'PENDING')
      .gte('match_date', today())
      .order('match_date', { ascending: true })
      .order('match_number', { ascending: true })

    if (error) {
      setMessage('Could not load current Premium Analysis: ' + error.message)
      return false
    }

    setPremiumMemberPredictions(data || [])
    return true
  }

  function changePremiumField(field, value) {
    setPremiumForm(previous => ({
      ...previous,
      [field]: value,
      ...(field === 'prediction_type'
        ? {
            prediction_selection:
              value === 'MATCH_DRAW' ? 'X' : ''
          }
        : {})
    }))
  }

  function changePremiumFormResult(team, index, value) {
    setPremiumForm(previous => {
      const updated = [...previous[team]]
      updated[index] = value

      return {
        ...previous,
        [team]: updated
      }
    })
  }

  async function postPremiumPrediction(e) {
    e.preventDefault()
    setMessage('')

    if (!isFullAdmin) {
      setMessage('Only full administrators can post Premium predictions.')
      return
    }

    const isCorrectScore =
      premiumForm.prediction_type === 'CORRECT_SCORE'

    const selection = isCorrectScore
      ? premiumForm.prediction_selection.trim()
      : 'X'

    if (!premiumForm.match_date) {
      setMessage('Please select the match date.')
      return
    }

    if (
      !premiumForm.league.trim() ||
      !premiumForm.home_team.trim() ||
      !premiumForm.away_team.trim()
    ) {
      setMessage('Enter the league and both team names.')
      return
    }

    if (
      premiumForm.home_team.trim().toLowerCase() ===
      premiumForm.away_team.trim().toLowerCase()
    ) {
      setMessage('Home team and away team cannot be the same.')
      return
    }

    if (!selection) {
      setMessage('Enter the predicted Correct Score.')
      return
    }

    if (isCorrectScore && !/^\d+-\d+$/.test(selection)) {
      setMessage('Correct Score must be entered like 2-1 or 1-0.')
      return
    }

    if (
      premiumForm.home_form.some(result => !result) ||
      premiumForm.away_form.some(result => !result)
    ) {
      setMessage('Please select all five H2H results for both teams.')
      return
    }

    const h2hMatches = premiumForm.home_form.every(
      (result, index) =>
        oppositeResult[result] === premiumForm.away_form[index]
    )

    if (!h2hMatches) {
      setMessage(
        'The H2H results do not correspond. A home-team win must be an away-team loss, a home-team loss must be an away-team win, and draws must match.'
      )
      return
    }

    setBusy(true)

    const payload = {
      match_date: premiumForm.match_date,
      match_number: Number(premiumForm.match_number),
      league: premiumForm.league.trim(),
      home_team: premiumForm.home_team.trim(),
      away_team: premiumForm.away_team.trim(),
      kickoff_time: premiumForm.kickoff_time || null,
      prediction_type: premiumForm.prediction_type,
      prediction_selection: selection,
      analysis: premiumForm.analysis.trim() || null,
      home_form: premiumForm.home_form,
      away_form: premiumForm.away_form,
      status: 'PENDING'
    }

    const { error } = await supabase
      .from('premium_predictions')
      .insert(payload)

    if (error) {
      if (error.code === '23505') {
        setMessage('This match number has already been used for this date. Choose another match number.')
      } else {
        setMessage('Premium prediction posting failed: ' + error.message)
      }
    } else {
      setMessage('Premium Analysis prediction posted successfully!')
      setPremiumForm(emptyPremiumForm())
      await loadPremiumPredictions(true)
    }

    setBusy(false)
  }

  async function updatePremiumResult(match) {
    if (!isFullAdmin) {
      setMessage('Only full administrators can update Premium results.')
      return
    }

    const homeScore = document.getElementById('premium-home-' + match.id)?.value
    const awayScore = document.getElementById('premium-away-' + match.id)?.value
    const status = document.getElementById('premium-status-' + match.id)?.value

    const oneScoreEntered =
      (homeScore !== '' && homeScore != null) !==
      (awayScore !== '' && awayScore != null)

    if (oneScoreEntered) {
      setMessage('Enter both final scores, or leave both blank.')
      return
    }

    const hasFinalScore =
      homeScore !== '' && homeScore != null &&
      awayScore !== '' && awayScore != null

    if (
      hasFinalScore &&
      (
        !Number.isInteger(Number(homeScore)) ||
        !Number.isInteger(Number(awayScore)) ||
        Number(homeScore) < 0 ||
        Number(awayScore) < 0
      )
    ) {
      setMessage('Final scores must be valid non-negative whole numbers.')
      return
    }

    setBusy(true)

    const { error } = await supabase
      .from('premium_predictions')
      .update({
        final_home_score: hasFinalScore ? Number(homeScore) : null,
        final_away_score: hasFinalScore ? Number(awayScore) : null,
        status
      })
      .eq('id', match.id)

    setMessage(
      error
        ? 'Premium result update failed: ' + error.message
        : 'Premium result updated successfully!'
    )

    if (!error) {
      await loadPremiumPredictions(true)
      await loadPremiumMemberPredictions()
    }

    setBusy(false)
  }
  
  // --------------------------------------------------
  // PREMIUM MEMBERSHIP APPLICATIONS
  // --------------------------------------------------

  async function submitPremiumRequest(e) {
    e.preventDefault()
    setMessage('')
    setMembershipMessage('')

    if (!session?.user) {
      setMessage('Please sign in with your verified email first.')
      return
    }

    if (!session.user.email_confirmed_at) {
      setMessage('Please verify your email address before applying for Premium membership.')
      return
    }

    if (!['WEEKLY', 'MONTHLY'].includes(membershipPlan)) {
      setMessage('Please select a valid weekly or monthly membership plan.')
      return
    }

    setBusy(true)

    try {
      // Auth state can update before the profile request finishes. Fetch the
      // profile here as well so a fast submit cannot fail on a state race.
      let applicantProfile = profile
      if (!applicantProfile?.full_name) {
        const { data, error: profileError } = await supabase
          .from('profiles')
          .select('full_name')
          .eq('user_id', session.user.id)
          .maybeSingle()

        if (profileError) throw profileError
        applicantProfile = data
        if (data) setProfile(current => ({ ...(current || {}), ...data }))
      }

      if (!applicantProfile?.full_name) {
        setMessage('Your account profile name is missing. Please update your account details before applying.')
        return
      }

      // Check the database before inserting to prevent duplicate pending
      // requests when the page has just finished signing in.
      const { data: pendingRequests, error: pendingError } = await supabase
        .from('premium_requests')
        .select('id')
        .eq('user_id', session.user.id)
        .eq('status', 'pending')
        .limit(1)

      if (pendingError) throw pendingError
      if (pendingRequests?.length) {
        setMessage('You already have a pending Premium membership application. Please contact support for its review.')
        await loadProfile(session.user.id)
        openPage('support')
        return
      }

      const { error } = await supabase
        .from('premium_requests')
        .insert({
          user_id: session.user.id,
          full_name: applicantProfile.full_name,
          email: session.user.email,
          membership_plan: membershipPlan,
          status: 'pending',
          message: `Application for ${membershipPlan} Premium membership`
        })

      if (error) throw error

      setMembershipMessage(
        `Your ${membershipPlan.toLowerCase()} Premium membership request has been submitted successfully. Registered account: ${session.user.email}. Selected plan: ${membershipPlan.toLowerCase()}. Please message the AI SCORE VISTA administrator on Telegram or email and include these details so your request can be reviewed and approved. Premium matches become visible only after approval.`
      )
      setMessage('')
      await loadProfile(session.user.id)
      openPage('support')
    } catch (error) {
      setMessage('Application submission failed: ' + (error?.message || 'Please try again or contact support.'))
    } finally {
      setBusy(false)
    }
  }

  async function loadPremiumRequests(authorizedAdmin = false) {
    // The explicit argument handles the initial admin login before React
    // has finished updating isFullAdmin state.
    if (!authorizedAdmin && !isFullAdmin) return false

    const { data, error } = await supabase
      .from('premium_requests')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) {
      setMessage('Could not load membership applications: ' + error.message)
      return false
    }

    setPremiumRequests(data || [])
    return true
  }

  async function reviewPremiumRequest(requestId, decision) {
    if (!isFullAdmin) {
      setMessage('Only full administrators can review membership applications.')
      return
    }

    let adminNote = ''

    if (decision === 'rejected') {
      adminNote = window.prompt(
        'Optional reason for rejecting this application:'
      ) || ''
    }

    setBusy(true)
    setMessage('')

    const { error } = await supabase.rpc('review_premium_request', {
      p_request_id: requestId,
      p_decision: decision,
      p_admin_note: adminNote
    })

    if (error) {
      setMessage('Membership review failed: ' + error.message)
    } else {
      setMessage(
        decision === 'approved'
          ? 'Membership application approved successfully.'
          : 'Membership application rejected.'
      )

      await loadPremiumRequests(true)
    }

    setBusy(false)
  }

  async function deletePremiumRequest(requestId) {
    if (!isFullAdmin) {
      setMessage('Only full administrators can delete membership requests.')
      return
    }
    const confirmed = window.confirm('Delete this membership application? This removes the request only; it does not delete the applicant’s account.')
    if (!confirmed) return
    setBusy(true)
    setMessage('')
    const { error } = await supabase.rpc('delete_premium_request', {
      p_request_id: requestId
    })
    if (error) {
      setMessage('Could not delete membership request: ' + error.message)
    } else {
      setPremiumRequests(current => current.filter(item => item.id !== requestId))
      setMessage('Membership application deleted. The user account remains intact.')
    }
    setBusy(false)
  }

  async function adminDeleteUserAccount(request) {
    if (!isFullAdmin) {
      setMessage('Only full administrators can delete user accounts.')
      return
    }

    if (!request?.user_id) {
      setMessage('This application has no valid user account ID.')
      return
    }

    const confirmed = window.confirm(
      `Permanently delete the account belonging to ${request.full_name || 'this user'}? This action cannot be undone.`
    )

    if (!confirmed) return

    setBusy(true)
    setMessage('')

    try {
      const { data, error } = await supabase.functions.invoke(
        'admin-delete-account',
        {
          method: 'POST',
          body: {
            target_user_id: request.user_id
          }
        }
      )

      if (error || !data?.success) {
        setMessage(
          'Account deletion failed: ' +
          (error?.message || data?.error || 'Please contact support.')
        )
        return
      }

      setMessage('User account deleted successfully.')
      await loadPremiumRequests(true)
    } catch (error) {
      setMessage(
        'Account deletion failed: ' +
        (error?.message || 'Please contact support.')
      )
    } finally {
      setBusy(false)
    }
  }

  // --------------------------------------------------
  // DISPLAY HELPERS
  // --------------------------------------------------
  
const isCorrectScore =
  form.market_type.trim().toLowerCase() === 'correct score'

const isPremiumCorrectScore =
  premiumForm.prediction_type === 'CORRECT_SCORE'

const isPremiumMember =
  profile?.access_status === 'approved' &&
  profile?.membership_started_at &&
  profile?.membership_expires_at &&
  new Date(profile.membership_started_at) <= new Date() &&
  new Date(profile.membership_expires_at) > new Date()

const extractMarketOdds = analysis => {
  const match = String(analysis || '').match(/market\\s*odds\\s*:\\s*([0-9]+(?:\\.[0-9]+)?)/i)
  return match ? Number(match[1]).toFixed(2) : null
}

const visibleDailyPredictions = predictions.filter(
  match => match.match_date >= getSevenDaysAgo()
)

const tomorrow = () => {
  const date = new Date(Date.now() + 86400000)
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Lagos', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(date)
  const values = Object.fromEntries(parts.map(part => [part.type, part.value]))
  return `${values.year}-${values.month}-${values.day}`
}

const selectedDailyDate = dailyView === 'today' ? today() : tomorrow()
const selectedDailyPredictions = visibleDailyPredictions.filter(match => match.match_date === selectedDailyDate)
const previousDailyResults = visibleDailyPredictions
  .filter(match => match.match_date < today() && settledStatuses.includes(match.status))
  .sort((a, b) =>
    b.match_date.localeCompare(a.match_date) ||
    String(b.kickoff_time || '').localeCompare(String(a.kickoff_time || ''))
  )

const publicHistory = premiumPredictions.filter(
  match =>
    settledStatuses.includes(match.status) &&
    match.match_date >= getOneMonthAgo() &&
    match.match_date <= today()
)


function openPremiumAnalysis() {
  setMessage('')
  setSidebarOpen(false)

  if (isAdminRoute) {
    setSelectedSection('premium')
    setActivePage('admin')
    if (isFullAdmin) {
      loadPremiumPredictions(true)
      loadPremiumSchedule()
    }
  } else {
    setActivePage('premium')
    if (isPremiumMember) {
      loadPremiumMemberPredictions()
    }
  }

  if (isAdminRoute) {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
}

function openPage(page) {
  setMessage('')

  if (page === 'privacy-policy') {
    window.history.pushState({}, '', '/privacy-policy')
  } else if (window.location.pathname === '/privacy-policy') {
    window.history.pushState({}, '', '/')
  }

  if (isAdminRoute) {
    if (page === 'admin') {
      setSelectedSection('home')
      setActivePage('admin')
      return
    }

    if (['daily', 'premium', 'membership', 'notifications', 'statistics'].includes(page)) {
      setSelectedSection(page)
      setActivePage('admin')
    } else {
      setActivePage(page)
    }
  } else {
    setActivePage(page)
  }

  if (page === 'daily') {
    loadPredictions()
  }

  if (page === 'history') {
    loadPremiumPredictions(false)
  }

  if (page === 'premium') {
    if (isFullAdmin) {
      loadPremiumPredictions(true)
      loadPremiumSchedule()
    } else if (isPremiumMember) {
      loadPremiumMemberPredictions()
    }
  }

  if (page === 'membership' && isFullAdmin) {
    loadPremiumRequests(true)
  }

  if (page === 'notifications') {
    setNotificationError('')
  }

  if (page === 'statistics') {
    loadStatistics()
  }
}

  // --------------------------------------------------
  // LOADING SCREEN
  // --------------------------------------------------

  if (showSplash || loading) {
  return (
    <div className="loading splash-screen">
      <img
        src="/ai-score-vista-icon.png"
        alt="AI SCORE VISTA App Icon"
        className="splash-logo"
      />
      <h1>AI SCORE VISTA</h1>
      <p>SMARTER FOOTBALL INSIGHTS</p>
      <div className="splash-loader"></div>
    </div>
  )
}
const dismissNotification = () => {
  setNotificationAlert(null)
}

  // --------------------------------------------------
  // PASSWORD RECOVERY SCREEN
  // --------------------------------------------------

  if (recoveryMode) {
    return (
      <main className="login-page">
        <div className="login-card">
          <img className="brand-icon" src="/ai-score-vista-icon.png" alt="AI SCORE VISTA" />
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

  // --------------------------------------------------
  // EMAIL CONFIRMATION INSTRUCTIONS
  // --------------------------------------------------

  if (confirmationMode) {
    return (
      <main className="email-confirmation-page">
        <section className="email-confirmation-card">
          <img
            className="email-confirmation-logo"
            src="/ai-score-vista-icon.png"
            alt="AI SCORE VISTA"
          />
          <span className="email-confirmation-kicker">ACCOUNT REGISTRATION</span>
          <h1>Confirm your email address</h1>
          <p className="email-confirmation-lead">
            Your AI SCORE VISTA account is almost ready.
          </p>
          <div className="email-confirmation-address">{confirmationEmail}</div>
          <p>
            We have sent a confirmation link to this email address. Open the
            message and select <strong>Confirm your email</strong> to activate
            your account.
          </p>
          <p className="email-confirmation-note">
            If you cannot find the message, check your spam or junk folder.
            You do not need to enter a verification code on this page.
          </p>
          <button
            type="button"
            className="email-confirmation-primary"
            onClick={resendConfirmationEmail}
            disabled={busy}
          >
            {busy ? 'Sending confirmation email…' : 'RESEND CONFIRMATION EMAIL'}
          </button>
          <button
            type="button"
            className="email-confirmation-secondary"
            onClick={() => {
              setConfirmationMode(false)
              setAuthMode('login')
              setMessage('After confirming your email, sign in to continue.')
            }}
          >
            RETURN TO SIGN IN
          </button>
          {message && <p className="email-confirmation-message">{message}</p>}
        </section>
      </main>
    )
  }

  // --------------------------------------------------
  // PUBLIC APPLICATION
  // --------------------------------------------------

  return (
    <main className="dashboard">
    {showDeleteAccountConfirm && (
      <div className="account-delete-modal-backdrop">
        <section
          className="account-delete-modal"
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="account-delete-confirmation-message"
        >
          <p id="account-delete-confirmation-message">
            Are you sure you want to permanently delete your AI SCORE VISTA account? This cannot be undone.
          </p>
          <div className="account-delete-modal-actions">
            <button
              type="button"
              className="account-delete-cancel"
              onClick={() => setShowDeleteAccountConfirm(false)}
              disabled={busy}
            >
              CANCEL
            </button>
            <button
              type="button"
              className="account-delete-confirm"
              onClick={confirmDeleteAccount}
              disabled={busy}
            >
              YES, DELETE
            </button>
          </div>
        </section>
      </div>
    )}

{notificationAlert && (
  <div className="notification-popup" role="alert" aria-live="assertive">
    <div className="notification-popup-content">
      <span className="notification-popup-label">NEW AI SCORE VISTA ANNOUNCEMENT</span>
      <h3>{notificationAlert.title}</h3>
      <p>{notificationAlert.message}</p>
      <button type="button" onClick={dismissNotification}>DISMISS</button>
    </div>
  </div>
)}
{!isAdminRoute && (
  <header className="topbar">
  <div className="brand-area">
    <img
  src="/ai-score-vista-logo.jpg"
  alt="AI SCORE VISTA logo"
  className="brand-logo"
/>
    <div>
      <h1>AI SCORE VISTA</h1>
      <p>SMARTER FOOTBALL INSIGHTS</p>
    </div>
  </div>
</header>
)}
{!isAdminRoute && (
  <section className="welcome">
  <div className="welcome-content">
    <span className="welcome-label">
      INTELLIGENT FOOTBALL ANALYSIS
    </span>
    <h2>See the Game Beyond the Score.</h2>
    <p>
      Explore daily match insights, detailed football analysis
      and exclusive premium content — all in one place.
    </p>
    <button
      className="submit-button"
      onClick={() => openPage('daily')}
    >
      EXPLORE DAILY ANALYSIS
    </button>
  </div>
  <div className="welcome-decoration">
    <span>AI</span>
    <span>SCORE</span>
    <span>VISTA</span>
  </div>
</section>
)}
{!isAdminRoute && (
  <nav className="admin-navigation public-navigation">
    <button
      className={activePage === 'home' ? 'active' : ''}
      onClick={() => openPage('home')}
    >
      HOME
    </button>

    <button
      className={activePage === 'daily' ? 'active' : ''}
      onClick={() => openPage('daily')}
    >
      DAILY ANALYSIS
    </button>

    <button
      className={activePage === 'premium' ? 'active' : ''}
      onClick={openPremiumAnalysis}
    >
      PREMIUM ANALYSIS
    </button>

    <button
      className={activePage === 'history' ? 'active' : ''}
      onClick={() => openPage('history')}
    >
      PREMIUM HISTORY
    </button>

    <button
      className={activePage === 'channel' ? 'active' : ''}
      onClick={() => openPage('channel')}
    >
      CHANNEL INSIGHTS
    </button>

    <button
      className={activePage === 'notifications' ? 'active' : ''}
      onClick={() => openPage('notifications')}
    >
      NOTIFICATIONS
    </button>

    <button
      className={activePage === 'support' ? 'active' : ''}
      onClick={() => openPage('support')}
    >
      CONTACT SUPPORT
    </button>

    <button
      className={activePage === 'about' ? 'active' : ''}
      onClick={() => openPage('about')}
    >
      ABOUT US
    </button>
  </nav>
)}
      
{isAdminRoute && session && (isFullAdmin || isDailyAdmin) && (
  <nav className="admin-navigation">
    <button
      className={selectedSection === 'home' ? 'active' : ''}
      onClick={() => openPage('admin')}
    >
      DASHBOARD
    </button>

    {(isDailyAdmin || isFullAdmin) && (
      <button
        className={selectedSection === 'daily' ? 'active' : ''}
        onClick={() => openPage('daily')}
      >
        DAILY ANALYSIS
      </button>
    )}

    {isFullAdmin && (
      <button
        className={selectedSection === 'premium' ? 'active' : ''}
        onClick={() => openPage('premium')}
      >
        PREMIUM ANALYSIS
      </button>
    )}

    {isFullAdmin && (
      <button
        className={selectedSection === 'membership' ? 'active' : ''}
        onClick={() => openPage('membership')}
      >
        MEMBERSHIP
      </button>
    )}

    {isFullAdmin && (
      <button
        className={selectedSection === 'notifications' ? 'active' : ''}
        onClick={() => openPage('notifications')}
      >
        NOTIFICATIONS
      </button>
    )}

    <button
      className="refresh"
      onClick={logout}
      disabled={busy}
    >
      SIGN OUT
    </button>
  </nav>
)}
      {message && (
        <div className="message">
          {message}
        </div>
      )}
   
{/* HOME */}

{activePage === 'home' && (
  <div className="home-page home-dashboard">

    <section className="panel home-hero">
      <div className="home-hero-copy">
        <span className="home-eyebrow"><span className="home-live-dot" /> FOOTBALL INTELLIGENCE HUB</span>
        <h2>Welcome to <span>AI SCORE VISTA</span></h2>
        <p className="home-hero-lead">
          Your destination for football match analysis, daily insights,
          Correct Score analysis and Match Draw (X) predictions.
        </p>
        <p className="home-hero-description">
          Explore Daily Analysis, review settled Premium History records,
          or apply for Premium membership to access current Premium
          Analysis.
        </p>
        <button
          className="home-daily-button"
          onClick={() => openPage('daily')}
        >
          VIEW DAILY ANALYSIS
        </button>
      </div>
      <div className="home-hero-art" aria-hidden="true">
        <div className="home-orbit home-orbit-one" />
        <div className="home-orbit home-orbit-two" />
        <div className="home-ball">⚽</div>
        <span className="home-art-label home-art-label-bottom">INSIGHT · ANALYSIS · RESULTS</span>
      </div>
    </section>

    <div className="home-feature-grid">
      <section className="panel home-feature-card home-premium-card">
        <div className="home-card-topline">
          <span className="home-card-icon" aria-hidden="true">✦</span>
        </div>
        <h2>Premium Membership</h2>
        {isPremiumMember ? (
          <p>
            Your Premium membership is currently active. Visit Premium
            Analysis to view available premium predictions.
          </p>
        ) : (
          <p>
            Create an account, verify your email address and submit a
            membership application to request Premium access.
          </p>
        )}
        <button
          className="home-premium-button"
          onClick={openPremiumAnalysis}
        >
          VIEW PREMIUM ANALYSIS
        </button>
        <div className="home-card-decoration" aria-hidden="true">PREMIUM</div>
      </section>

      {session && (
        <section className="panel home-feature-card home-account-card">
          <div className="home-card-topline">
            <span className="home-card-icon home-account-icon" aria-hidden="true">⌁</span>
          </div>
          <h2>Delete Account</h2>
          <p>
            You can permanently delete your AI SCORE VISTA account
            and associated account information.
          </p>
          <button
            className="refresh"
            onClick={deleteAccount}
            disabled={busy}
          >
            {busy ? 'PROCESSING...' : 'DELETE MY ACCOUNT'}
          </button>
          <div className="home-card-decoration" aria-hidden="true">ACCOUNT</div>
        </section>
      )}
    </div>

    <div className="home-dashboard-signature">
      <span>AI SCORE VISTA</span>
      <span>FOOTBALL ANALYSIS AND INSIGHTS</span>
    </div>

  </div>
)}

{/* PRIVACY POLICY PAGE */}

{activePage === 'privacy-policy' && (
  <div className="home-page">
    <section className="panel">
      <h2>Privacy Policy</h2>

      <p>
        <strong>AI SCORE VISTA</strong>
      </p>

      <p>
        Your privacy matters to us. This Privacy Policy explains
        what information AI SCORE VISTA collects, how we use it,
        how it is stored, and the choices available to you when
        using our football analysis platform.
      </p>

      <h3>1. Information We Collect</h3>

      <p>
        When you create an account, we collect information such
        as your full name and email address. Your password is
        managed securely through our authentication provider
        and is not intended to be accessible to us in plain text.
      </p>

      <p>
        We may also process account profile information,
        Premium membership applications, membership plan
        information, and records relating to your use of
        the application.
      </p>

      <h3>2. How We Use Your Information</h3>

      <p>
        We use information collected to:
      </p>

      <ul>
        <li>Create and manage user accounts.</li>
        <li>Verify email addresses and authenticate users.</li>
        <li>Review and manage Premium membership applications.</li>
        <li>Provide application features and customer support.</li>
        <li>Maintain application security and functionality.</li>
        <li>Understand application usage and visitor statistics.</li>
      </ul>

      <h3>3. Application Usage and Visitor Tracking</h3>

      <p>
        AI SCORE VISTA uses a randomly generated visitor
        identifier stored in your browser to help distinguish
        visitors and maintain visitor statistics.
      </p>

      <p>
        We may record visitor identifiers, visit dates and,
        where applicable, an association between a visit and
        a signed-in account.
      </p>

      <p>
        This information helps us understand general application
        usage and maintain usage statistics.
      </p>

      <h3>4. Data Storage and Service Providers</h3>

      <p>
        AI SCORE VISTA uses third-party technology providers
        to operate the service:
      </p>

      <ul>
        <li>
          <strong>Supabase:</strong> Used for account
          authentication and application database services.
        </li>
        <li>
          <strong>Vercel:</strong> Used to host and deliver
          the application.
        </li>
      </ul>

      <p>
        These providers may process information as necessary
        to provide their services and support the operation
        of AI SCORE VISTA.
      </p>

      <h3>5. Data Protection</h3>

      <p>
        We take reasonable steps to protect personal
        information against unauthorised access, alteration,
        disclosure or loss. However, no internet-based
        service can guarantee absolute security.
      </p>

      <h3>6. Data Retention</h3>

      <p>
        We retain personal information for as long as reasonably
        necessary to provide the service and meet applicable
        legal, security or operational requirements.
      </p>

      <p>
        When an account is successfully deleted, the account
        profile, authentication account, membership application,
        administrator access records and visit records associated
        with that account are deleted through our account
        deletion process.
      </p>

      <p>
        Public football analysis and public announcements may
        remain available after account deletion. Administrator
        references associated with a deleted account may be
        cleared while the public content is retained.
      </p>

      <h3>7. Your Privacy Choices</h3>

      <p>
        You may request access to or correction of your
        personal information, or request deletion of your
        account, by contacting our support team.
      </p>

      <h3>8. Account Deletion</h3>

      <p>
        You can request permanent deletion of your AI SCORE
        VISTA account from the Home page after signing in
        by selecting DELETE MY ACCOUNT and confirming
        your request.
      </p>

      <p>
        If you cannot access your account, you can submit
        an account deletion request through our public
        Account Deletion page or by emailing:
      </p>

      <p>
        <strong>aiscorevista@gmail.com</strong>
      </p>

      <p>
        Use the subject line ACCOUNT DELETION REQUEST
        and include the email address registered to your
        account. We may request verification to confirm
        account ownership before processing the request.
      </p>

      <p>
        Account deletion removes the personal account
        information and associated records covered by
        our deletion process. Public football analysis
        and announcements may be retained as described
        in this policy.
      </p>

      <h3>9. Changes to This Policy</h3>

      <p>
        We may update this Privacy Policy when our services
        or privacy practices change. Any updated version
        will be published on this page.
      </p>

      <h3>10. Contact Us</h3>

      <p>
        For privacy questions, personal information requests
        or account deletion assistance, contact:
      </p>

      <p>
        <strong>AI SCORE VISTA Support</strong>
      </p>

      <p>
        <strong>aiscorevista@gmail.com</strong>
      </p>

      <button
        className="refresh"
        onClick={() => openPage('home')}
      >
        CLOSE PRIVACY POLICY
      </button>
    </section>
  </div>
)}

{/* PUBLIC ACCOUNT DELETION PAGE */}

{activePage === 'delete-account' && (
  <div className="home-page">
    <section className="panel">
      <h2>Delete Your AI SCORE VISTA Account</h2>

      <p>
        We respect your privacy. This page explains how
        you can request permanent deletion of your
        AI SCORE VISTA account and associated personal data.
      </p>

      <h3>1. Delete your account inside the app</h3>

      <p>
        If you can access your account, open AI SCORE VISTA,
        sign in, go to the Home page and select
        DELETE MY ACCOUNT. Follow the confirmation prompt
        to complete the deletion request.
      </p>

      <h3>2. Request deletion if you cannot access your account</h3>

      <p>
        You can request account deletion without signing
        in or reinstalling the application. Send an email
        to our support team using the link below:
      </p>

      <p>
        <strong>
          <a href="mailto:aiscorevista@gmail.com?subject=ACCOUNT%20DELETION%20REQUEST">
            aiscorevista@gmail.com
          </a>
        </strong>
      </p>

      <p>
        Use the subject line ACCOUNT DELETION REQUEST
        and include the email address registered to your
        AI SCORE VISTA account. We may request additional
        information to verify account ownership before
        processing your request.
      </p>

      <h3>3. What happens when your account is deleted?</h3>

      <p>
        Our account deletion process removes your
        authentication account, account profile, Premium
        membership application, administrator access
        records and associated visit records.
      </p>

      <p>
        Administrator references associated with your
        account may be cleared from public announcements
        and other users' membership applications while
        those records are retained.
      </p>

      <p>
        Public football analysis and public announcements
        may remain available because they are not personal
        account records.
      </p>

      <h3>4. Need help?</h3>

      <p>
        For account deletion questions or other privacy
        requests, contact:
      </p>

      <p>
        <strong>AI SCORE VISTA Support</strong>
      </p>

      <p>
        <strong>aiscorevista@gmail.com</strong>
      </p>
    </section>
  </div>
)}

{/* DAILY ANALYSIS - PUBLIC AND ADMIN */}

  {(activePage === 'daily' ||
  (isAdminRoute &&
   activePage === 'admin' &&
   selectedSection === 'daily')) && (
        <>
          {isAdminRoute && (isFullAdmin || isDailyAdmin) && (
            <section className="panel">
              <h2>Daily Analysis Administration</h2>
              <p className="hint">
                Manage up to five Daily Analysis predictions per date. API-Football
                synchronization adds eligible fixtures and settles completed results
                without replacing published selections.
              </p>
              <div className="section-heading">
                <p className="hint">API-Football fixture and results synchronization</p>
                <button
                  className="refresh"
                  type="button"
                  onClick={runDailyAnalysisSync}
                  disabled={syncingDaily || busy}
                >
                  {syncingDaily ? 'SYNCING…' : 'SYNC API-FOOTBALL'}
                </button>
              </div>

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
                      <option value="4">Match 4</option>
                      <option value="5">Match 5</option>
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

                <label>Prediction market</label>
                <select
                  value={form.market_type}
                  onChange={e => changeField('market_type', e.target.value)}
                  required
                >
                  <option value="Match Result">Match Result</option>
                  <option value="Correct Score">Correct Score</option>
                  <option value="Over/Under">Over/Under</option>
                  <option value="Both Teams To Score">Both Teams To Score</option>
                  <option value="Double Chance">Double Chance</option>
                  <option value="Other">Other</option>
                </select>

                <label>Prediction selection</label>
                <input
                  value={form.prediction_selection}
                  onChange={e => changeField('prediction_selection', e.target.value)}
                  placeholder="e.g. Home Win, 2-1, Over 2.5"
                  required
                />

                {isCorrectScore && (
                  <div className="form-grid">
                    <div>
                      <label>Predicted home score</label>
                      <input
                        type="number"
                        min="0"
                        step="1"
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
                        step="1"
                        value={form.predicted_away_score}
                        onChange={e => changeField('predicted_away_score', e.target.value)}
                        required
                      />
                    </div>
                  </div>
                )}

                <h3>Home Team – Last 5 Results</h3>

                <div className="form-grid">
                  {form.home_form.map((result, index) => (
                    <div key={'daily-home-' + index}>
                      <label>Match {index + 1}</label>
                      <select
                        value={result}
                        onChange={e =>
                          changeFormResult('home_form', index, e.target.value)
                        }
                        required
                      >
                        <option value="" disabled>Select result</option>
                        <option value="W">W – Win</option>
                        <option value="L">L – Loss</option>
                        <option value="D">D – Draw</option>
                      </select>
                    </div>
                  ))}
                </div>

                <h3>Away Team – Last 5 Results</h3>

                <div className="form-grid">
                  {form.away_form.map((result, index) => (
                    <div key={'daily-away-' + index}>
                      <label>Match {index + 1}</label>
                      <select
                        value={result}
                        onChange={e =>
                          changeFormResult('away_form', index, e.target.value)
                        }
                        required
                      >
                        <option value="" disabled>Select result</option>
                        <option value="W">W – Win</option>
                        <option value="L">L – Loss</option>
                        <option value="D">D – Draw</option>
                      </select>
                    </div>
                  ))}
                </div>

                <label>Optional match analysis</label>
                <textarea
                  value={form.analysis}
                  onChange={e => changeField('analysis', e.target.value)}
                  placeholder="Enter your match analysis..."
                  rows="3"
                />

                <button className="submit-button" disabled={busy}>
                  {busy ? 'Publishing...' : 'PUBLISH DAILY ANALYSIS'}
                </button>
              </form>
            </section>
          )}

          <section className="panel" id="daily-section">
            <h2>Daily Analysis</h2>
            <p className="hint">
              Daily football predictions and in-depth match analysis.
            </p>

            <div className="daily-view-tabs" role="group" aria-label="Choose prediction date">
              <button type="button" aria-pressed={dailyView === 'today'} className={dailyView === 'today' ? 'active' : ''} onClick={() => setDailyView('today')}>
                <span>TODAY</span><small>{today()}</small>
              </button>
              <button type="button" aria-pressed={dailyView === 'tomorrow'} className={dailyView === 'tomorrow' ? 'active' : ''} onClick={() => setDailyView('tomorrow')}>
                <span>TOMORROW</span><small>{tomorrow()}</small>
              </button>
              <button type="button" aria-pressed={dailyView === 'results'} className={dailyView === 'results' ? 'active' : ''} onClick={() => setDailyView('results')}>
                <span>DAILY RESULTS</span><small>Last 7 days</small>
              </button>
            </div>
            {dailyView !== 'results' ? (
            <>
            <div className="section-heading">
              <p className="hint">
                {dailyView === 'today' ? "Today's" : "Tomorrow's"} predictions and their current status.
              </p>

              <button
                type="button"
                className="refresh"
                onClick={() => refreshSection('daily', [loadPredictions], 'Daily Analysis refreshed successfully.')}
                disabled={busy || refreshingSection === 'daily'}
              >
                {refreshingSection === 'daily' ? 'REFRESHING…' : 'REFRESH'}
              </button>
            </div>

            {selectedDailyPredictions.length === 0 && (
              <p>No {dailyView === 'today' ? "today's" : "tomorrow's"} Daily Analysis predictions are currently available.</p>
            )}

            {selectedDailyPredictions.map(match => (
              <article className="match-card" key={match.id}>
                <div className="match-heading">
                  <span>{match.league}</span>
                  <span>{match.match_date}</span>
                </div>

                <h3>{match.home_team} vs {match.away_team}</h3>

                {match.kickoff_time && (
                  <p className="hint">
                    Kickoff: {String(match.kickoff_time).slice(0, 5)}
                  </p>
                )}

                <p className="score">
                  Market: {match.market_type || 'Prediction'}
                </p>

                <p className="score">
                  Selection: {match.prediction_selection ||
                    `${match.predicted_home_score} - ${match.predicted_away_score}`}
                </p>

                {match.source !== 'api_football' && match.analysis && <p>{match.analysis}</p>}

                <div className="daily-h2h-panel">
                  <h4>Head-to-Head · Last 5 Meetings</h4>
                  <div className="history-forms">
                    {[{name: match.home_team, results: (match.home_form || []).slice(0, 5)}, {name: match.away_team, results: (match.away_form || []).slice(0, 5)}].map((team, teamIndex) => (
                      <div key={teamIndex} className="daily-h2h-team">
                        <strong>{team.name}</strong>
                        <div className="result-row" aria-label={team.name + ' results in the last five head-to-head meetings'}>
                          {team.results.map((result, index) => (
                            <span className={'result ' + result} key={index} title={result === 'W' ? 'Won' : result === 'D' ? 'Draw' : 'Lost'} aria-label={result === 'W' ? 'Won' : result === 'D' ? 'Draw' : 'Lost'}>
                              {result}
                            </span>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <p className="status-line">
                  Status:{' '}
                  <strong className={'status ' + match.status}>
                    {match.status}
                  </strong>

                  {match.final_home_score !== null &&
                    match.final_home_score !== undefined &&
                    <> · Final score: {match.final_home_score} - {match.final_away_score}</>}
                </p>

                {isAdminRoute && activePage === 'admin' && (isFullAdmin || isDailyAdmin) && (
                  <div className="result-editor">
                    <input
                      id={'home-' + match.id}
                      type="number"
                      min="0"
                      step="1"
                      placeholder="Final home score"
                      defaultValue={match.final_home_score ?? ''}
                    />

                    <input
                      id={'away-' + match.id}
                      type="number"
                      min="0"
                      step="1"
                      placeholder="Final away score"
                      defaultValue={match.final_away_score ?? ''}
                    />

                    <select
                      id={'status-' + match.id}
                      defaultValue={match.status || 'PENDING'}
                    >
                      <option value="PENDING">PENDING</option>
                      <option value="WON">WON</option>
                      <option value="LOST">LOST</option>
                      <option value="VOID">VOID</option>
                    </select>

                    <button
                      onClick={() => updateResult(match)}
                      disabled={busy}
                    >
                      Update Daily Result
                    </button>
                  </div>
                )}
              </article>
            ))}

            </>
            ) : (
            <>
            <div className="section-heading daily-previous-heading">
              <h3>Daily Results · Last 7 Days</h3>
              <span className="hint">Older settled results are automatically removed after the seven-day window.</span>
            </div>
            {previousDailyResults.length === 0 ? (
              <p>No previous Daily Analysis results are available within the last seven days.</p>
            ) : (
              <div className="daily-previous-results">
                {previousDailyResults.map(match => (
                  <article className="daily-previous-card" key={match.id}>
                    <div className="match-heading">
                      <span>{match.league || 'Competition not specified'}</span>
                      <span>{match.match_date}</span>
                    </div>
                    <h4>{match.home_team} vs {match.away_team}</h4>
                    <p className="score">
                      Prediction market: <strong>{match.market_type || 'Prediction'}</strong>
                    </p>
                    <p className="score">
                      Selected prediction: <strong>{match.prediction_selection || (match.predicted_home_score !== null && match.predicted_away_score !== null ? `${match.predicted_home_score} - ${match.predicted_away_score}` : 'Not recorded')}</strong>
                    </p>
                    <p className="score">
                      Final score: {match.final_home_score ?? '—'} - {match.final_away_score ?? '—'}
                    </p>
                    <p className="status-line">
                      Outcome:{' '}
                      <strong className={'status ' + match.status}>{match.status}</strong>
                    </p>
                  </article>
                ))}
              </div>
            )}
            </>
            )}
          </section>
        </>
      )}
      {/* PREMIUM ANALYSIS */}
      
{(activePage === 'premium' ||
  (isAdminRoute && activePage === 'admin' && selectedSection === 'premium')) && (
  <div id="premium-section">
          
{!session && (
  <div className="premium-gateway-shell">
    <section className="premium-gateway-hero">
      <span className="premium-gateway-eyebrow">AI SCORE VISTA · MEMBERS AREA</span>
      <h2>Unlock Premium Football Analysis</h2>
      <p>Sign in to your account or create one to request weekly or monthly membership. Your premium match analysis becomes available after an administrator reviews and approves your request.</p>
      <div className="premium-gateway-steps">
        <div><strong>01</strong><span>Create your account</span></div>
        <div><strong>02</strong><span>Choose weekly or monthly</span></div>
        <div><strong>03</strong><span>Contact support for approval</span></div>
      </div>
    </section>
    <section className="panel premium-auth-panel">
      <span className="premium-auth-kicker">SECURE MEMBER ACCESS</span>
      <h2>
        {authMode === 'register'
          ? 'Create Your Account'
          : 'Welcome Back'}
      </h2>

      <p>
        {authMode === 'register'
          ? 'Register with your real name and email. Verify your email before applying for membership.'
          : 'Sign in with the email address and password linked to your verified AI SCORE VISTA account.'}
      </p>

    <div className="result-editor">
      <button
        className={authMode === 'login' ? 'submit-button' : 'refresh'}
        onClick={() => {
          setAuthMode('login')
          setMessage('')
        }}
      >
        SIGN IN
      </button>

      <button
        className={authMode === 'register' ? 'submit-button' : 'refresh'}
        onClick={() => {
          setAuthMode('register')
          setMessage('')
        }}
      >
        REGISTER
      </button>
    </div>

    {authMode === 'register' ? (
      <form onSubmit={register} className="prediction-form">
        <label>Full name</label>
        <input
          value={fullName}
          onChange={e => setFullName(e.target.value)}
          placeholder="Enter your full name"
          required
        />

        <label>Email address</label>
        <input
          type="email"
          value={email}
          onChange={e => setEmail(e.target.value)}
          placeholder="Enter your email address"
          required
        />

        <label>Password</label>
        <input
          type="password"
          value={password}
          onChange={e => setPassword(e.target.value)}
          placeholder="Create a password"
          minLength="8"
          required
        />

        <p className="hint">
          Verify your email address before applying for Premium membership.
        </p>

        <button className="submit-button" disabled={busy}>
          {busy ? 'Creating account...' : 'CREATE ACCOUNT'}
        </button>
      </form>
    ) : (
      <form onSubmit={login} className="prediction-form">
        <label>Email address</label>
        <input
          type="email"
          value={email}
          onChange={e => setEmail(e.target.value)}
          placeholder="Enter your email address"
          required
        />

        <label>Password</label>
        <input
          type="password"
          value={password}
          onChange={e => setPassword(e.target.value)}
          placeholder="Enter your password"
          required
        />

        <button className="submit-button" disabled={busy}>
          {busy ? 'Signing in...' : 'SIGN IN'}
        </button>

        <button
          type="button"
          className="secondary-button"
          onClick={sendPasswordRecovery}
          disabled={busy}
        >
          Send password recovery email
        </button>
      </form>
    )}

    {message && <p className="hint">{message}</p>}
    </section>
  </div>
)}
          {session && !isPremiumMember && !isFullAdmin && (
            <section className="panel premium-application-panel">
              <span className="premium-auth-kicker">MEMBERSHIP APPLICATION</span>
              <h2>Choose Your Premium Access</h2>

              <p>
                Your email must be verified before applying. Select the membership period that suits you. Your request will be sent to the Admin panel for review; access is activated only after approval.
              </p>

              <div className="premium-application-status">
                <span>ACCOUNT STATUS</span>
                <strong>{profile?.access_status || 'Pending'}</strong>
              </div>

              {premiumRequest?.status === 'pending' ? (
                <p className="message">
                  Your membership application is awaiting administrator
                  review. Please wait for an update.
                </p>
              ) : premiumRequest?.status === 'rejected' ? (
                <p className="message">
                  Your previous application was rejected.
                  {premiumRequest.admin_note
                    ? ' Admin note: ' + premiumRequest.admin_note
                    : ''}
                </p>
              ) : (
                <form
                  onSubmit={submitPremiumRequest}
                  className="prediction-form"
                >
                  <label>Choose your membership plan</label>

                  <select
                    value={membershipPlan}
                    onChange={e => setMembershipPlan(e.target.value)}
                  >
                    <option value="WEEKLY">Weekly Membership - 7 days</option>
                    <option value="MONTHLY">Monthly Membership - 1 month</option>
                  </select>

                  <p className="hint">
                    Your application will be reviewed by an administrator.
                    Submitting an application does not automatically grant
                    Premium access.
                  </p>

                  <button className="submit-button" disabled={busy}>
                    {busy ? 'Submitting...' : 'SUBMIT MEMBERSHIP APPLICATION'}
                  </button>
                </form>
              )}
            </section>
          )}

          {session && isPremiumMember && !isFullAdmin && (
            <section className="panel">
              <h2>Welcome to Premium Analysis</h2>
              <p>
                Your Premium membership is active. This section contains
                current Correct Score and Match Draw (X) analysis.
              </p>

              <p className="hint">
                Contact Support For VIP Membership Premium Enquiry &amp; Access
              </p>

              <p>
                Membership plan: <strong>{profile?.membership_plan}</strong>
              </p>

              <p>
                Membership expires:{' '}
                <strong>
                  {profile?.membership_expires_at
                    ? new Date(profile.membership_expires_at).toLocaleDateString()
                    : 'Not available'}
                </strong>
              </p>

              <button
                type="button"
                className="refresh"
                onClick={() => refreshSection('premium-member', [loadPremiumMemberPredictions], 'Premium Analysis refreshed successfully.')}
                disabled={busy || refreshingSection === 'premium-member'}
              >
                {refreshingSection === 'premium-member' ? 'REFRESHING…' : 'REFRESH PREMIUM ANALYSIS'}
              </button>

              {premiumMemberPredictions.map(match => (
                <article className="premium-history-card premium-analysis-card" key={match.id}>
                  <div className="premium-history-card-top">
                    <span className="premium-history-league">{match.league}</span>
                    <span className="premium-history-date">{match.match_date} · Match {match.match_number}</span>
                  </div>

                  <div className="premium-history-teams">
                    <div className="premium-history-team">
                      <span className="premium-team-label">HOME</span>
                      <strong>{match.home_team}</strong>
                    </div>
                    <span className="premium-vs">VS</span>
                    <div className="premium-history-team premium-away-team">
                      <span className="premium-team-label">AWAY</span>
                      <strong>{match.away_team}</strong>
                    </div>
                  </div>

                  <div className="premium-history-picks">
                    <div className="premium-history-pick">
                      <span>PREDICTION TYPE</span>
                      <strong>{match.prediction_type === 'MATCH_DRAW' ? 'Match Draw (X)' : 'Correct Score'}</strong>
                    </div>
                    <div className="premium-history-pick premium-selection-pick">
                      <span>OUR SELECTION</span>
                      <strong>{match.prediction_selection}</strong>
                    </div>
                  </div>

                  <div className="premium-analysis-kickoff">
                    <span className="premium-team-label">KICKOFF</span>
                    <strong>{match.kickoff_time ? String(match.kickoff_time).slice(0, 5) : 'Time to be confirmed'}</strong>
                  </div>

                  {match.analysis && <p className="premium-history-analysis">{match.analysis}</p>}

                  <div className="premium-history-h2h">
                    <span className="premium-history-h2h-heading">RECENT FORM & HEAD-TO-HEAD</span>
                    <div className="history-forms">
                      <div>
                        <small>{match.home_team}</small>
                        <div className="result-row">
                          {(match.home_form || []).map((result, index) => (
                            <span className={'result ' + result} key={index}>{result}</span>
                          ))}
                        </div>
                      </div>
                      <div>
                        <small>{match.away_team}</small>
                        <div className="result-row">
                          {(match.away_form || []).map((result, index) => (
                            <span className={'result ' + result} key={index}>{result}</span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="premium-history-resultbar premium-analysis-statusbar">
                    <span className="premium-history-settled">● CURRENT PREMIUM PICK</span>
                    <span className="premium-history-kickoff">Status: Pending</span>
                  </div>
                </article>
              ))}
              {premiumMemberPredictions.length === 0 && (
                <p>No current Premium Analysis has been published yet.</p>
              )}
            </section>
          )}
                </div>
      )}

          {/* FULL ADMINISTRATOR PREMIUM MANAGEMENT */}

{isAdminRoute &&
 activePage === 'admin' &&
 selectedSection === 'premium' &&
 isFullAdmin && (
  <>
    <section className="panel">
      <h2>Next Premium Analysis Schedule</h2>
      <p className="hint">Set the date displayed publicly in the Premium History section. You can change and save it whenever the schedule changes.</p>
      <label htmlFor="next-premium-analysis-date">Next Premium Analysis date</label>
      <input id="next-premium-analysis-date" type="date" value={nextPremiumAnalysisDate} onChange={e => setNextPremiumAnalysisDate(e.target.value)} />
      <button type="button" className="submit-button" onClick={savePremiumSchedule} disabled={savingPremiumSchedule || !nextPremiumAnalysisDate}>
        {savingPremiumSchedule ? 'SAVING DATE…' : 'SAVE SCHEDULE DATE'}
      </button>
    </section>

    <section className="panel">
      <h2>Premium Analysis Management</h2>
      <p className="hint">
                  Post Correct Score and Match Draw (X) predictions here.
                  Premium History is updated automatically when you settle
                  these records.
                </p>

                <form
                  onSubmit={postPremiumPrediction}
                  className="prediction-form"
                >
                  <div className="form-grid">
                    <div>
                      <label>Match date</label>
                      <input
                        type="date"
                        value={premiumForm.match_date}
                        onChange={e =>
                          changePremiumField('match_date', e.target.value)
                        }
                        required
                      />
                    </div>

                    <div>
                      <label>Match number</label>
                      <select
                        value={premiumForm.match_number}
                        onChange={e =>
                          changePremiumField('match_number', e.target.value)
                        }
                      >
                        <option value="1">Match 1</option>
                        <option value="2">Match 2</option>
                        <option value="3">Match 3</option>
                        <option value="4">Match 4</option>
                      </select>
                    </div>

                    <div>
                      <label>League</label>
                      <input
                        value={premiumForm.league}
                        onChange={e =>
                          changePremiumField('league', e.target.value)
                        }
                        placeholder="e.g. Premier League"
                        required
                      />
                    </div>

                    <div>
                      <label>Kickoff time</label>
                      <input
                        type="time"
                        value={premiumForm.kickoff_time}
                        onChange={e =>
                          changePremiumField('kickoff_time', e.target.value)
                        }
                      />
                    </div>

                    <div>
                      <label>Home team</label>
                      <input
                        value={premiumForm.home_team}
                        onChange={e =>
                          changePremiumField('home_team', e.target.value)
                        }
                        placeholder="Home team"
                        required
                      />
                    </div>

                    <div>
                      <label>Away team</label>
                      <input
                        value={premiumForm.away_team}
                        onChange={e =>
                          changePremiumField('away_team', e.target.value)
                        }
                        placeholder="Away team"
                        required
                      />
                    </div>
                  </div>

                  <h3>Premium Prediction Type</h3>

                  <label>Choose prediction category</label>
                  <select
                    value={premiumForm.prediction_type}
                    onChange={e =>
                      changePremiumField('prediction_type', e.target.value)
                    }
                    required
                  >
                    <option value="CORRECT_SCORE">Correct Score</option>
                    <option value="MATCH_DRAW">Match Draw (X)</option>
                  </select>

                  {isPremiumCorrectScore ? (
                    <div>
                      <label>Predicted Correct Score</label>
                      <input
                        value={premiumForm.prediction_selection}
                        onChange={e =>
                          changePremiumField(
                            'prediction_selection',
                            e.target.value
                          )
                        }
                        placeholder="Example: 2-1"
                        pattern="[0-9]+-[0-9]+"
                        title="Enter a score like 2-1 or 1-0"
                        required
                      />
                    </div>
                  ) : (
                    <div>
                      <label>Prediction Selection</label>
                      <input value="X" readOnly />
                      <p className="hint">
                        Match Draw (X) is automatically selected.
                      </p>
                    </div>
                  )}

                  <h3>Head-to-Head Record – Last 5 Meetings</h3>

                  <p className="hint">
                    Match 1 is the most recent meeting and Match 5 is the
                    oldest. Both teams' results must correspond to the same
                    five meetings.
                  </p>

                  <h3>
                    {premiumForm.home_team.trim() || 'Home Team'} – H2H Results
                  </h3>

                  <div className="form-grid">
                    {premiumForm.home_form.map((result, index) => (
                      <div key={'premium-home-' + index}>
                        <label>Previous Meeting {index + 1}</label>
                        <select
                          value={result}
                          onChange={e =>
                            changePremiumFormResult(
                              'home_form',
                              index,
                              e.target.value
                            )
                          }
                          required
                        >
                          <option value="" disabled>Select result</option>
                          <option value="W">W – Win</option>
                          <option value="L">L – Loss</option>
                          <option value="D">D – Draw</option>
                        </select>
                      </div>
                    ))}
                  </div>

                  <h3>
                    {premiumForm.away_team.trim() || 'Away Team'} – H2H Results
                  </h3>

                  <div className="form-grid">
                    {premiumForm.away_form.map((result, index) => (
                      <div key={'premium-away-' + index}>
                        <label>Previous Meeting {index + 1}</label>
                        <select
                          value={result}
                          onChange={e =>
                            changePremiumFormResult(
                              'away_form',
                              index,
                              e.target.value
                            )
                          }
                          required
                        >
                          <option value="" disabled>Select result</option>
                          <option value="W">W – Win</option>
                          <option value="L">L – Loss</option>
                          <option value="D">D – Draw</option>
                        </select>
                      </div>
                    ))}
                  </div>

                  <p className="hint">
                    If the home team won a meeting, the away team must have
                    lost that same meeting. Draws must match.
                  </p>

                  <label>Optional match analysis</label>
                  <textarea
                    value={premiumForm.analysis}
                    onChange={e =>
                      changePremiumField('analysis', e.target.value)
                    }
                    placeholder="Enter your match analysis..."
                    rows="3"
                  />

                  <button className="submit-button" disabled={busy}>
                    {busy ? 'Posting...' : 'PUBLISH PREMIUM PREDICTION'}
                  </button>
                </form>
              </section>

              <section className="panel">
                <div className="section-heading">
                  <div>
                    <h2>Premium Prediction Management</h2>
                    <p className="hint">
                      Manage current predictions and update their results.
                      Settled records automatically appear in public Premium
                      History.
                    </p>
                  </div>

                  <button
                    type="button"
                    className="refresh"
                    onClick={() => refreshSection('premium-admin', [() => loadPremiumPredictions(true)], 'Premium Analysis refreshed successfully.')}
                    disabled={refreshingSection === 'premium-admin'}
                  >
                    {refreshingSection === 'premium-admin' ? 'REFRESHING…' : 'REFRESH'}
                  </button>
                </div>

                {premiumPredictions.length === 0 && (
                  <p>No Premium predictions posted yet.</p>
                )}

                {premiumPredictions.map(match => (
                  <article className="premium-history-card premium-analysis-card premium-admin-analysis-card" key={match.id}>
                    <div className="premium-history-card-top">
                      <span className="premium-history-league">{match.league}</span>
                      <span className="premium-history-date">{match.match_date} · Match {match.match_number}</span>
                    </div>

                    <div className="premium-history-teams">
                      <div className="premium-history-team">
                        <span className="premium-team-label">HOME</span>
                        <strong>{match.home_team}</strong>
                      </div>
                      <span className="premium-vs">VS</span>
                      <div className="premium-history-team premium-away-team">
                        <span className="premium-team-label">AWAY</span>
                        <strong>{match.away_team}</strong>
                      </div>
                    </div>

                    <div className="premium-history-picks">
                      <div className="premium-history-pick">
                        <span>PREDICTION TYPE</span>
                        <strong>{match.prediction_type === 'MATCH_DRAW' ? 'Match Draw (X)' : 'Correct Score'}</strong>
                      </div>
                      <div className="premium-history-pick premium-selection-pick">
                        <span>OUR SELECTION</span>
                        <strong>{match.prediction_selection}</strong>
                      </div>
                    </div>

                    {match.kickoff_time && (
                      <div className="premium-analysis-kickoff">
                        <span className="premium-team-label">KICKOFF</span>
                        <strong>{String(match.kickoff_time).slice(0, 5)}</strong>
                      </div>
                    )}

                    {match.analysis && <p className="premium-history-analysis">{match.analysis}</p>}

                    <div className="premium-history-resultbar premium-analysis-statusbar">
                      <span className="premium-history-settled">● {match.status}</span>
                      {match.final_home_score !== null && match.final_home_score !== undefined && (
                        <span className="premium-history-final">FINAL SCORE <strong>{match.final_home_score} - {match.final_away_score}</strong></span>
                      )}
                    </div>

                    <div className="premium-admin-result-editor">
                      <div className="premium-team-label">ADMIN SETTLEMENT CONTROLS</div>
                      <div className="result-editor">
                        <input id={'premium-home-' + match.id} type="number" min="0" step="1" placeholder="Final home score" defaultValue={match.final_home_score ?? ''} />
                        <input id={'premium-away-' + match.id} type="number" min="0" step="1" placeholder="Final away score" defaultValue={match.final_away_score ?? ''} />
                        <select id={'premium-status-' + match.id} defaultValue={match.status}>
                          <option value="PENDING">PENDING</option>
                          <option value="WON">WON</option>
                          <option value="LOST">LOST</option>
                          <option value="VOID">VOID</option>
                        </select>
                        <button onClick={() => updatePremiumResult(match)} disabled={busy}>Update Premium Result</button>
                      </div>
                    </div>
                  </article>
                ))}
              </section>

        </>
      )}

      {/* PUBLIC PREMIUM HISTORY */}

      {activePage === 'history' && (
        <section className="panel premium-history-panel" id="history-section">
          <div className="premium-history-title">
            <span className="premium-history-kicker">AI SCORE VISTA · VERIFIED ARCHIVE</span>
            <h2>Premium History</h2>
            <p className="hint">
              Previous Settled Premium Correct Score And Draw (X) Predictions. Only Completed Records Are Displayed Here.
            </p>
          </div>

          <div className="premium-schedule-banner">
            <div className="premium-schedule-icon" aria-hidden="true">✦</div>
            <div className="premium-schedule-copy">
              <span className="premium-schedule-label">NEXT PREMIUM RELEASE</span>
              <strong>Our Next Premium Analysis Is Scheduled</strong>
              <span className="premium-schedule-date">{nextPremiumAnalysisDate
                ? new Date(nextPremiumAnalysisDate + 'T00:00:00').toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }).replace(/ /g, '/')
                : 'To Be Announced'}</span>
            </div>
            <button
              type="button"
              className="refresh"
              onClick={() => refreshSection('history', [() => loadPremiumPredictions(false), loadPremiumSchedule], 'Premium History refreshed successfully.')}
              disabled={refreshingSection === 'history'}
            >
              {refreshingSection === 'history' ? 'REFRESHING…' : 'REFRESH'}
            </button>
          </div>

          {publicHistory.length === 0 && (
            <p>No settled Premium History records are available yet.</p>
          )}

          {publicHistory.map(match => (
            <article className="premium-history-card" key={match.id}>
              <div className="premium-history-card-top">
                <span className="premium-history-league">{match.league}</span>
                <span className="premium-history-date">{match.match_date} · Match {match.match_number}</span>
              </div>

              <div className="premium-history-teams">
                <div className="premium-history-team">
                  <span className="premium-team-label">HOME</span>
                  <strong>{match.home_team}</strong>
                </div>
                <span className="premium-vs">VS</span>
                <div className="premium-history-team premium-away-team">
                  <span className="premium-team-label">AWAY</span>
                  <strong>{match.away_team}</strong>
                </div>
              </div>

              <div className="premium-history-picks">
                <div className="premium-history-pick">
                  <span>PREDICTION TYPE</span>
                  <strong>{match.prediction_type === 'MATCH_DRAW' ? 'Match Draw (X)' : 'Correct Score'}</strong>
                </div>
                <div className="premium-history-pick premium-selection-pick">
                  <span>OUR SELECTION</span>
                  <strong>{match.prediction_selection}</strong>
                </div>
              </div>

              <div className="premium-history-resultbar">
                <span className="premium-history-settled">✓ SETTLED RECORD</span>
                <span className="premium-history-final">
                  FINAL SCORE <strong>{match.final_home_score ?? '—'} - {match.final_away_score ?? '—'}</strong>
                </span>
                {match.kickoff_time && <span className="premium-history-kickoff">Kickoff {String(match.kickoff_time).slice(0, 5)}</span>}
              </div>

              {match.analysis && <p className="premium-history-analysis">{match.analysis}</p>}

              <div className="premium-history-h2h">
                <div className="premium-history-h2h-heading">PREVIOUS HEAD-TO-HEAD FORM</div>
              <div className="history-forms">
                <div>
                  <small>{match.home_team} – Previous H2H</small>
                  <div className="result-row">
                    {(match.home_form || []).map((result, index) => (
                      <span className={'result ' + result} key={index}>
                        {result}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <small>{match.away_team} – Previous H2H</small>
                  <div className="result-row">
                    {(match.away_form || []).map((result, index) => (
                      <span className={'result ' + result} key={index}>
                        {result}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              </div>
              <div className="premium-history-bottom">
                <span className={'premium-history-outcome ' + String(match.status || '').toLowerCase()}>{match.status || 'COMPLETED'}</span>
                <span>Verified premium archive</span>
              </div>
            </article>
          ))}
        </section>
      )}

      {/* CHANNEL INSIGHTS */}

      {activePage === 'channel' && (
  <section className="panel" id="channel-section">
    <h2>Channel Insights</h2>
    <p>
      Follow AI SCORE VISTA on Telegram for channel updates, match
      insights and announcements.
    </p>

    <a
      href="https://t.me/AIScorePulse1"
      target="_blank"
      rel="noreferrer"
      className="telegram-channel-button"
    >
      VISIT OUR TELEGRAM CHANNEL
    </a>
  </section>
)}

      {/* NOTIFICATIONS */}

      
{((!isAdminRoute && activePage === 'notifications') ||
  (isAdminRoute &&
   activePage === 'admin' &&
   selectedSection === 'notifications')) && (
  <section className="panel" id="notifications-section">

    <h2>{isAdminRoute ? 'Manage Notifications' : 'Notifications'}</h2>

    {isAdminRoute && isFullAdmin && (
      <section className="panel">
        <h3>Send New Notification</h3>

        <form
          onSubmit={sendNotification}
          className="prediction-form"
        >
          <label>Notification Title</label>

          <input
            type="text"
            value={notificationTitle}
            onChange={e => setNotificationTitle(e.target.value)}
            placeholder="Enter notification title"
            required
          />

          <label>Notification Message</label>

          <textarea
            value={notificationMessage}
            onChange={e => setNotificationMessage(e.target.value)}
            placeholder="Write your announcement here..."
            rows="5"
            required
          />

          <button
            type="submit"
            className="submit-button"
            disabled={busy}
          >
            {busy ? 'SENDING...' : 'SEND NOTIFICATION'}
          </button>
        </form>

        {notificationError && (
          <p className="hint">{notificationError}</p>
        )}
      </section>
    )}

    {isAdminRoute && (
      <button
        type="button"
        className="secondary-button"
        onClick={() => setSelectedSection('home')}
      >
        BACK TO ADMIN DASHBOARD
      </button>
    )}

    <div className="notification-preferences">
      <div>
        <strong>Notification alerts</strong>
        <p>Enable a sound and browser alert when a new announcement arrives while this app is open.</p>
        <span>{notificationAlertsEnabled && notificationPermission === 'granted' ? 'Alerts enabled on this device' : 'Alerts not enabled on this device'}</span>
      </div>
      <button type="button" className="secondary-button" onClick={enableNotificationAlerts}>
        {notificationAlertsEnabled && notificationPermission === 'granted' ? 'REFRESH ALERT PERMISSION' : 'ENABLE SOUND & ALERTS'}
      </button>
    </div>
    <h3>Latest Announcements</h3>

    {notifications.length === 0 ? (
      <p className="hint">No announcements available yet.</p>
    ) : (
      notifications.map(notification => (
        <div className="panel" key={notification.id}>
          <h3>{notification.title}</h3>
          <p>{notification.message}</p>
          <p className="hint">
            {new Date(notification.created_at).toLocaleString()}
          </p>
        </div>
      ))
    )}

  </section>
)}
      {/* CONTACT SUPPORT */}
      
{activePage === 'support' && (
  <div className="support-container" id="support-section">
    <div className="support-card">
      <div className="support-icon">🎧</div>

      <h2>AI SCORE VISTA</h2>
      <h3>Contact Support</h3>

      <p className="support-description">
        Contact Support For Enquiry About AI Score Vista Premium Analysis.
      </p>

      {membershipMessage && (
        <div className="membership-support-notice">
          <span className="premium-auth-kicker">REQUEST RECEIVED</span>
          <h4>Your membership request is in the Admin review queue.</h4>
          <p>{membershipMessage}</p>
          <p><strong>Next step:</strong> Message the administrator and include your registered email address and selected membership plan. Approval is required before Premium matches are unlocked.</p>
        </div>
      )}

      <a
        href="https://t.me/aiscore01"
        className="support-button telegram"
        target="_blank"
        rel="noopener noreferrer"
      >
        ✈ CHAT ON TELEGRAM
      </a>

      <a
        href="https://wa.me/3197010279713"
        className="support-button whatsapp"
        target="_blank"
        rel="noopener noreferrer"
      >
        Contact on WhatsApp
      </a>

      <a
        href="mailto:aiscorevista@gmail.com"
        className="support-button email"
      >
        ✉ SEND AN EMAIL
      </a>

      <p className="support-footer">
        AI SCORE VISTA Support Team<br />
        We're here to help.
      </p>
    </div>
  </div>
)}

      {/* ABOUT US */}

{activePage === 'about' && (
  <div className="about-container" id="about-section">
    <h1>ABOUT AI SCORE VISTA</h1>

    <div className="welcome about-welcome-box">
      <img
        src="/ai-score-vista-logo.jpg"
        alt="AI SCORE VISTA app logo"
        className="about-welcome-logo"
      />
      <p>Welcome to AI SCORE VISTA – Smarter Football Insights Through Technology.</p>
    </div>

    <p>
      AI SCORE VISTA is a football analysis platform designed to help football enthusiasts explore matches through data-driven insights, statistical research and artificial intelligence.
    </p>

    <p>
      Our goal is to make football analysis more accessible, informative and easier to understand by combining available football statistics with intelligent analytical technology.
    </p>

    <h2>WHAT WE OFFER</h2>

    <p>
      <strong>1. Free Football Analysis</strong><br />
      Access selected daily football match analyses, supported by available statistics, team performance and historical match data.
    </p>

    <p>
      <strong>2. AI-Powered Match Insights</strong><br />
      Our analytical system evaluates important football indicators, including recent team form, head-to-head records, goal statistics and other relevant performance factors to generate informative match assessments.
    </p>

    <p>
      <strong>3. Premium Analysis</strong><br />
      For users seeking additional analytical insights, AI SCORE VISTA offers a dedicated Premium Analysis section accessible to approved premium members.
    </p>

    <p>
      <strong>4. Daily Football Updates</strong><br />
      Stay informed with selected football fixtures, match information and analytical updates.
    </p>

    <h2>OUR MISSION</h2>
    <p>
      Our mission is to combine football knowledge, statistical research and artificial intelligence to provide users with accessible, transparent and informative football analysis.
    </p>

    <h2>OUR COMMITMENT</h2>
    <p>
      We are committed to improving the quality of our analytical services, maintaining transparency and providing a user-friendly experience.
    </p>

    <p>
      We continuously aim to improve our analytical methods as more reliable football data becomes available.
    </p>

    <h2>DISCLAIMER</h2>
    <div className="disclaimer">
      <p>
        AI SCORE VISTA provides football analysis and statistical predictions for informational and entertainment purposes only. Football predictions are estimates based on available information and are not guaranteed outcomes. Actual match results may differ from any analysis or prediction provided.
      </p>
      <p>
        AI SCORE VISTA does not guarantee winnings or financial returns. Users should exercise independent judgment and use the information responsibly.
      </p>
    </div>

    <h2>THANK YOU FOR CHOOSING US</h2>

    <p>Thank you for being part of AI SCORE VISTA.</p>

    <div className="footer">
      AI SCORE VISTA<br />
      Intelligent Football Analysis.<br />
      Better Match Insights.
    </div>
  </div>
)}

      {/* ACCOUNT: SIGN IN AND REGISTRATION */}

      {activePage === 'account' && (
        <section className="panel">
          {session ? (
            <>
              <h2>Your Account</h2>

              <p>
                Signed in as: <strong>{session.user.email}</strong>
              </p>

              <p>
                Account status:{' '}
                <strong>{profile?.access_status || 'Pending'}</strong>
              </p>

              <p>
                Membership plan:{' '}
                <strong>{profile?.membership_plan || 'No active plan'}</strong>
              </p>

              <button
                className="refresh"
                onClick={() => openPage('premium')}
              >
                VIEW PREMIUM MEMBERSHIP
              </button>

              {(isFullAdmin || isDailyAdmin) && (
                <button
                  className="submit-button"
                  onClick={() => {
                    setAdminMode(true)
                    setActivePage('admin')
                    setMessage('Administrator dashboard opened.')
                  }}
                >
                  OPEN ADMINISTRATOR DASHBOARD
                </button>
              )}
            </>
          ) : (
            <>
              <h2>
                {authMode === 'register'
                  ? 'Create Your Account'
                  : 'Sign In'}
              </h2>

              <div className="result-editor">
                <button
                  className={authMode === 'login' ? 'submit-button' : 'refresh'}
                  onClick={() => {
                    setAuthMode('login')
                    setMessage('')
                  }}
                >
                  SIGN IN
                </button>

                <button
                  className={authMode === 'register' ? 'submit-button' : 'refresh'}
                  onClick={() => {
                    setAuthMode('register')
                    setMessage('')
                  }}
                >
                  REGISTER
                </button>
              </div>

              {authMode === 'register' ? (
                <form onSubmit={register} className="prediction-form">
                  <label>Full name</label>
                  <input
                    value={fullName}
                    onChange={e => setFullName(e.target.value)}
                    placeholder="Enter your full name"
                    required
                  />

                  <label>Email address</label>
                  <input
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="Enter your email address"
                    required
                  />

                  <label>Password</label>
                  <input
                    type="password"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder="Create a password"
                    minLength="8"
                    required
                  />

                  <p className="hint">
                    You must verify your email address before applying for
                    Premium membership.
                  </p>

                  <button className="submit-button" disabled={busy}>
                    {busy ? 'Creating account...' : 'CREATE ACCOUNT'}
                  </button>
                </form>
              ) : (
                <form onSubmit={login} className="prediction-form">
                  <label>Email address</label>
                  <input
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="Enter your email address"
                    required
                  />

                  <label>Password</label>
                  <input
                    type="password"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    required
                  />

                  <button className="submit-button" disabled={busy}>
                    {busy ? 'Signing in...' : 'SIGN IN'}
                  </button>

                  <button
                    type="button"
                    className="secondary-button"
                    onClick={sendPasswordRecovery}
                    disabled={busy}
                  >
                    Send password recovery email
                  </button>
                </form>
              )}
            </>
          )}
        </section>
      )}

      {/* ADMINISTRATOR DASHBOARD */}
      
{isAdminRoute && activePage === 'admin' && (
  <section className="panel">

    {!session ? (
      <>
        <h2>AI SCORE VISTA – Admin Login</h2>

        <p className="hint">
          Sign in with your existing administrator account.
        </p>

        <form onSubmit={login} className="prediction-form">
          <label>Administrator Email</label>

          <input
            type="email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            placeholder="Enter administrator email"
            required
          />

          <label>Password</label>

          <input
            type="password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            placeholder="Enter your password"
            required
          />

          <button
            className="submit-button"
            disabled={busy}
          >
            {busy ? 'Signing in...' : 'ADMINISTRATOR SIGN IN'}
          </button>

          <button
            type="button"
            className="secondary-button"
            onClick={sendPasswordRecovery}
            disabled={busy}
          >
            Recover Password
          </button>
        </form>

        {message && (
          <p className="hint">{message}</p>
        )}
      </>

    ) : (isFullAdmin || isDailyAdmin) ? (

      <>

        {/* ADMIN DASHBOARD HOME */}

        {selectedSection === 'home' && (
          <>
            <div className="section-heading">
              <div>
                <h2>Administrator Dashboard</h2>

                <p className="hint">
                  Select a section below to manage your app.
                </p>
              </div>

              <button
                type="button"
                className="refresh"
                onClick={() => logout()}
              >
                Sign Out
              </button>
            </div>

            {(isDailyAdmin || isFullAdmin) && (
              <button
                type="button"
                className="submit-button"
                onClick={() => openPage('daily')}
              >
                MANAGE DAILY ANALYSIS
              </button>
            )}

            {(isDailyAdmin || isFullAdmin) && (
              <section className="panel">
                <h3>API-FOOTBALL AUTOMATION</h3>
                <p className="hint">
                  Fetch eligible fixtures for today and tomorrow, then synchronize
                  completed match results without changing published selections.
                </p>
                <button
                  type="button"
                  className="submit-button"
                  onClick={runDailyAnalysisSync}
                  disabled={syncingDaily || busy}
                >
                  {syncingDaily ? 'SYNCHRONIZING API-FOOTBALL…' : 'SYNC API-FOOTBALL NOW'}
                </button>
              </section>
            )}

            {isFullAdmin && (
              <button
                type="button"
                className="submit-button"
                onClick={() => openPage('premium')}
              >
                MANAGE PREMIUM ANALYSIS
              </button>
            )}

            {isFullAdmin && (
              <button
                type="button"
                className="submit-button"
                onClick={() => openPage('membership')}
              >
                MANAGE MEMBERSHIP APPLICATIONS
              </button>
            )}

            {isFullAdmin && (
              <button
                type="button"
                className="submit-button"
                onClick={() => openPage('notifications')}
              >
                MANAGE NOTIFICATIONS
              </button>
            )}

            {isFullAdmin && (
              <button
                type="button"
                className="submit-button"
                onClick={() => openPage('statistics')}
              >
                VIEW APP STATISTICS
              </button>
            )}
          </>
        )}

        {/* SEPARATE MEMBERSHIP MANAGEMENT */}

        {isFullAdmin && selectedSection === 'membership' && (
          <section className="panel" id="membership-management">
            <div className="section-heading">
              <div>
                <h2>MEMBERSHIP APPLICATIONS</h2>
                <p className="hint">Review Premium access requests separately from Premium Analysis. Approvals activate the selected membership plan.</p>
              </div>
              <button type="button" className="refresh" onClick={() => refreshSection('membership', [() => loadPremiumRequests(true)], 'Membership applications refreshed successfully.')} disabled={busy || refreshingSection === 'membership'}>{refreshingSection === 'membership' ? 'REFRESHING…' : 'REFRESH'}</button>
            </div>
            <button type="button" className="secondary-button" onClick={() => setSelectedSection('home')}>BACK TO ADMIN DASHBOARD</button>
            <p><strong>Total requests:</strong> {premiumRequests.length} · <strong>Pending:</strong> {premiumRequests.filter(item => item.status === 'pending').length} · <strong>Approved:</strong> {premiumRequests.filter(item => item.status === 'approved').length}</p>
            {premiumRequests.length === 0 && <p>No membership applications found.</p>}
            {premiumRequests.map(request => (
              <article className="match-card" key={request.id}>
                <h3>{request.full_name || 'Applicant'}</h3>
                <p><strong>Email:</strong> {request.email || 'Not available'}</p>
                <p><strong>Plan:</strong> {request.membership_plan}</p>
                <p><strong>Application date:</strong> {new Date(request.created_at).toLocaleString()}</p>
                <p><strong>Status:</strong> {request.status?.toUpperCase()}</p>
                {request.message && <p>{request.message}</p>}
                {request.admin_note && <p>Admin note: {request.admin_note}</p>}
                <div className="result-editor">
                  {request.status === 'pending' && (
                    <button className="submit-button" onClick={() => reviewPremiumRequest(request.id, 'approved')} disabled={busy}>APPROVE ACCESS</button>
                  )}
                  {request.status === 'pending' && (
                    <button className="refresh" onClick={() => reviewPremiumRequest(request.id, 'rejected')} disabled={busy}>REJECT REQUEST</button>
                  )}
                  <button className="refresh" onClick={() => deletePremiumRequest(request.id)} disabled={busy}>DELETE REQUEST</button>
                </div>
              </article>
            ))}
          </section>
        )}

        {/* ADMIN STATISTICS */}

        {isFullAdmin && selectedSection === 'statistics' && (
          <section className="panel">

            <div className="section-heading">
              <h2>APP STATISTICS</h2>

              <button
                type="button"
                className="refresh"
                onClick={() => refreshSection('statistics', [loadStatistics], 'App statistics refreshed successfully.')}
                disabled={statisticsLoading || refreshingSection === 'statistics'}
              >
                {statisticsLoading || refreshingSection === 'statistics' ? 'REFRESHING…' : 'REFRESH'}
              </button>
            </div>

            <button
              type="button"
              className="secondary-button"
              onClick={() => setSelectedSection('home')}
            >
              BACK TO ADMIN DASHBOARD
            </button>

            {statisticsError && (
              <p className="hint">{statisticsError}</p>
            )}

            {statisticsLoading && (
              <p className="hint">Loading statistics...</p>
            )}

            {statistics && (
              <>
                <h3>DAILY ACTIVE USERS</h3>

                <p>Daily Active Users: {statistics.daily?.active_users ?? 0}</p>
                <p>Active Devices: {statistics.daily?.visitors ?? 0}</p>
                <p>Registered Active Users: {statistics.daily?.active_registered_users ?? 0}</p>
                <p>Android Active Users: {statistics.daily?.android_active_users ?? 0}</p>
                <p>iOS Active Users: {statistics.daily?.ios_active_users ?? 0}</p>
                <p>Web Active Visitors: {statistics.daily?.web_active_visitors ?? 0}</p>
                <p>Guest Visitors: {statistics.daily?.guest_visitors ?? 0}</p>
                <p>New Registrations: {statistics.daily?.new_registrations ?? 0}</p>

                <h3>WEEKLY ACTIVE USERS</h3>

                <p>Weekly Active Users: {statistics.weekly?.active_users ?? 0}</p>
                <p>Active Devices: {statistics.weekly?.visitors ?? 0}</p>
                <p>Registered Active Users: {statistics.weekly?.active_registered_users ?? 0}</p>
                <p>Android Active Users: {statistics.weekly?.android_active_users ?? 0}</p>
                <p>iOS Active Users: {statistics.weekly?.ios_active_users ?? 0}</p>
                <p>Web Active Visitors: {statistics.weekly?.web_active_visitors ?? 0}</p>
                <p>Guest Visitors: {statistics.weekly?.guest_visitors ?? 0}</p>
                <p>New Registrations: {statistics.weekly?.new_registrations ?? 0}</p>

                <h3>MONTHLY ACTIVE USERS</h3>

                <p>Monthly Active Users: {statistics.monthly?.active_users ?? 0}</p>
                <p>Active Devices: {statistics.monthly?.visitors ?? 0}</p>
                <p>Registered Active Users: {statistics.monthly?.active_registered_users ?? 0}</p>
                <p>Android Active Users: {statistics.monthly?.android_active_users ?? 0}</p>
                <p>iOS Active Users: {statistics.monthly?.ios_active_users ?? 0}</p>
                <p>Web Active Visitors: {statistics.monthly?.web_active_visitors ?? 0}</p>
                <p>Guest Visitors: {statistics.monthly?.guest_visitors ?? 0}</p>
                <p>New Registrations: {statistics.monthly?.new_registrations ?? 0}</p>

                <div className="section-heading">
                  <h3>GOOGLE PLAY STORE INSTALLS</h3>
                  <button type="button" className="refresh" onClick={syncPlayStoreReports} disabled={statisticsLoading}>
                    {statisticsLoading ? 'SYNCING…' : 'SYNC PLAY REPORTS'}
                  </button>
                </div>
                {playInstallStats?.configured ? (
                  <>
                    <p><strong>Latest reported day ({playInstallStats.last_report_date || 'date pending'}) — device installs:</strong> {playInstallStats.latest_report?.device_installs ?? 0}</p>
                    <p><strong>Latest reported day — user installs:</strong> {playInstallStats.latest_report?.user_installs ?? 0}</p>
                    <p><strong>Latest reported day — uninstalls:</strong> {playInstallStats.latest_report?.uninstalls ?? 0}</p>
                    <p><strong>Today — device installs:</strong> {playInstallStats.daily?.device_installs ?? 0}</p>
                    <p><strong>Daily user installs:</strong> {playInstallStats.daily?.user_installs ?? 0}</p>
                    <p><strong>Daily uninstalls:</strong> {playInstallStats.daily?.uninstalls ?? 0}</p>
                    <p><strong>Weekly device installs:</strong> {playInstallStats.weekly?.device_installs ?? 0}</p>
                    <p><strong>Weekly user installs:</strong> {playInstallStats.weekly?.user_installs ?? 0}</p>
                    <p><strong>Weekly uninstalls:</strong> {playInstallStats.weekly?.uninstalls ?? 0}</p>
                    <p><strong>Monthly device installs:</strong> {playInstallStats.monthly?.device_installs ?? 0}</p>
                    <p><strong>Monthly user installs:</strong> {playInstallStats.monthly?.user_installs ?? 0}</p>
                    <p><strong>Monthly uninstalls:</strong> {playInstallStats.monthly?.uninstalls ?? 0}</p>
                    <p><strong>All-time current device installs:</strong> {playInstallStats.all_time?.current_device_installs ?? 0}</p>
                    <p><strong>All-time current user installs:</strong> {playInstallStats.all_time?.current_user_installs ?? 0}</p>
                    <p><strong>All-time total user installs:</strong> {playInstallStats.all_time?.total_user_installs ?? 0}</p>
                    <p><strong>Lifetime user installs recorded:</strong> {playInstallStats.all_time?.lifetime_user_installs_recorded ?? 0}</p>
                    <p className="hint">Latest Google Play report date: {playInstallStats.last_report_date || 'Not available'}. Google export reports may be delayed by several days.</p>
                  </>
                ) : (
                  <p className="hint">No Google Play install report has been imported yet. Confirm the service-account and reports-bucket setup, then run Sync Play Reports. Google publishes these CSV exports with a typical delay of 3–7 days; the latest reported day is shown separately from today's figures.</p>
                )}

<h3>ALL-TIME STATISTICS</h3>

<p>Total Registered Accounts: {statistics.all_time?.registered_accounts ?? 0}</p>
<p>All-Time Unique Active Users: {statistics.all_time?.unique_active_users ?? 0}</p>
<p>Total Visit Records: {statistics.all_time?.total_visit_records ?? 0}</p>
<p>Unique Browsers / Devices Seen: {statistics.all_time?.unique_browsers ?? 0}</p>
<p>Android Devices Seen Since Tracking Was Enabled: {statistics.all_time?.android_devices_seen ?? 0}</p>
<p>iOS Devices Seen Since Tracking Was Enabled: {statistics.all_time?.ios_devices_seen ?? 0}</p>
</>
            )}

          </section>
        )}

      </>

    ) : (
      <p>You do not have administrator access.</p>
    )}

  </section>
)}

    {/* PUBLIC FOOTER */}

{!isAdminRoute && (
  <footer className="panel" style={{ marginTop: '24px' }}>
    <p className="hint">
      AI SCORE VISTA · Football Analysis and Insights
    </p>

    <button
      className="refresh"
      onClick={() => openPage('privacy-policy')}
    >
      PRIVACY POLICY
    </button>
  </footer>
)}

</main>
  )
}

export default App
