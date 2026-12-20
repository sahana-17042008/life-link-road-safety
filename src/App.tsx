import { useState, type SyntheticEvent } from 'react'
import { supabase } from './utils/supabase'
import './App.css'

type AccidentReport = {
  referenceId: string
  citizenName: string
  phone: string
  accidentType: string
  accidentDate: string
  location: string
  description: string
  status: string
  submittedAt: string
}

function App() {
  const [referenceId, setReferenceId] = useState('')
  const [trackId, setTrackId] = useState('')
  const [trackResult, setTrackResult] =
    useState<AccidentReport | null>(null)
  const [trackError, setTrackError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const [location, setLocation] = useState('')
  const [copied, setCopied] = useState(false)
  const [loading, setLoading] = useState(false)

  // Generate Reference ID
  const generateReferenceId = () => {
    return (
      'LIFE-' +
      crypto.randomUUID().substring(0, 8).toUpperCase()
    )
  }

  // Track Report
  const handleTrack = async (
  e: SyntheticEvent<HTMLFormElement>
) => {
  e.preventDefault()

  const id = trackId.trim().toUpperCase()

  setTrackResult(null)
  setTrackError('')

  try {
    const { data, error } = await supabase
      .from('accident_reports')
      .select('*')
      .eq('reference_id', id)
      .maybeSingle()

    if (error) {
      throw error
    }

    if (!data) {
      setTrackError('Report not found. Check your Reference ID.')
      return
    }

    setTrackResult({
      referenceId: data.reference_id,
      citizenName: data.citizen_name,
      phone: data.phone,
      accidentType: data.accident_type,
      accidentDate: data.accident_date,
      location: data.location,
      description: data.description,
      status: data.status,
      submittedAt: data.submitted_at || ''
    })

  } catch (error) {
    console.error('Tracking error:', error)
    setTrackError('Unable to track report. Please try again.')
  }
}

  // Submit Accident Report
  const handleSubmit = async (
    e: SyntheticEvent<HTMLFormElement>
  ) => {
    e.preventDefault()

    if (loading) return

    const form = e.currentTarget
    const formData = new FormData(form)

    const phone = String(
      formData.get('phone') || ''
    ).trim()

    if (!/^[6-9]\d{9}$/.test(phone)) {
      alert('Please enter a valid 10-digit Indian mobile number.')
      return
    }

    const id = generateReferenceId()

    const report = {
      reference_id: id,
      citizen_name: String(
        formData.get('citizenName') || ''
      ).trim(),
      phone,
      accident_type: String(
        formData.get('accidentType') || ''
      ),
      accident_date: String(
        formData.get('accidentDate') || ''
      ),
      location: String(
        formData.get('location') || ''
      ).trim(),
      description: String(
        formData.get('description') || ''
      ).trim(),
      status: 'Pending'
    }

    setLoading(true)

    try {
      const { error } = await supabase
        .from('accident_reports')
        .insert([report])

      if (error) {
        throw error
      }

      // Store minimal tracking information in this browser
      
      setReferenceId(id)

      setSuccessMessage(
        'Your accident report has been saved successfully!'
      )

      setTrackResult(null)
      setTrackError('')
      setTrackId('')
      setCopied(false)

      form.reset()
      setLocation('')

    } catch (error) {
      console.error('Submission error:', error)
      alert('Unable to save report. Please check Supabase settings.')
    } finally {
      setLoading(false)
    }
  }

  // Copy Reference ID
  const copyReferenceId = async () => {
    try {
      await navigator.clipboard.writeText(referenceId)
      setCopied(true)
    } catch {
      alert('Unable to copy Reference ID.')
    }
  }

  // GPS Location
  const getGPSLocation = () => {
    if (!navigator.geolocation) {
      alert('GPS is not supported by your browser.')
      return
    }

    navigator.geolocation.getCurrentPosition(
      position => {
        const gps =
          position.coords.latitude +
          ', ' +
          position.coords.longitude

        setLocation(gps)
        alert('Location captured successfully!')
      },
      () => {
        alert('Unable to get location. Please enter manually.')
      }
    )
  }

  return (
    <div className="app">

      {/* NAVBAR */}
      <nav className="navbar">
        <h2>🚦 LIFE-LINK</h2>

        <div className="nav-links">
          <a href="#home">Home</a>
          <a href="#about">About</a>
          <a href="#report">Report Accident</a>
          <a href="#track">Track Report</a>
        </div>

        <button className="login" type="button">
          Login
        </button>
      </nav>

      {/* HOME */}
      <section className="hero" id="home">
        <div className="hero-content">

          <p className="tag">
            ROAD SAFETY • SAVE LIVES
          </p>

          <h1>
            Every Second<br />
            <span>Can Save A Life.</span>
          </h1>

          <p>
            Report road accidents instantly, get emergency
            assistance and help make our roads safer.
          </p>

          <div className="hero-buttons">
            <a href="#report" className="primary">
              Report an Accident →
            </a>

            <a href="#track" className="secondary">
              Track Your Report
            </a>
          </div>

        </div>

        <div className="hero-icon">🚑</div>
      </section>

      {/* ABOUT */}
      <section className="services" id="about">

        <h2>How LIFE-LINK Helps You</h2>

        <div className="service-grid">

          <div className="service-card">
            <h3>🚨 Emergency Reporting</h3>
            <p>Report accidents quickly and easily.</p>
          </div>

          <div className="service-card">
            <h3>📍 Live Location</h3>
            <p>Share your accident location with responders.</p>
          </div>

          <div className="service-card">
            <h3>📋 Track Reports</h3>
            <p>Check the status of your accident report.</p>
          </div>

        </div>
      </section>

      {/* TRACK REPORT */}
      <section className="track-section" id="track">

        <div className="track-container">

          <div className="track-icon">📋</div>

          <p className="track-tag">
            REPORT TRACKING
          </p>

          <h2>Track Your Accident Report</h2>

          <p className="track-description">
            Enter your unique Reference ID to check your report.
          </p>

          <form
            className="track-form"
            onSubmit={handleTrack}
          >

            <label htmlFor="trackId">
              Your Reference ID
            </label>

            <input
              type="text"
              id="trackId"
              placeholder="Example: LIFE-ABC12345"
              value={trackId}
              onChange={e => setTrackId(e.target.value)}
              required
            />

            <button type="submit">
              🔍 Track My Report
            </button>

          </form>

          <div className="track-hint">
            🔒 Keep your Reference ID safe.
          </div>

          {trackError && (
            <div className="track-result">
              <h3>❌ Report Not Found</h3>
              <p>{trackError}</p>
            </div>
          )}

          {trackResult && (
            <div className="track-result">

              <h3>✅ Report Found!</h3>

              <p>
                <strong>Reference ID:</strong>{' '}
                {trackResult.referenceId}
              </p>

              <p>
                <strong>Accident Type:</strong>{' '}
                {trackResult.accidentType}
              </p>

              <p>
                <strong>Status:</strong>{' '}
                {trackResult.status}
              </p>

            </div>
          )}

        </div>
      </section>

      {/* ACCIDENT REPORT */}
      <section className="report-section" id="report">

        <h2>🚨 Accident Report Form</h2>

        <p>
          Enter accident details to get emergency assistance.
        </p>

        <form onSubmit={handleSubmit}>

          <input
            type="text"
            name="citizenName"
            placeholder="Citizen Name"
            required
            minLength={2}
          />

          <input
            type="tel"
            name="phone"
            placeholder="10-digit Mobile Number"
            pattern="[6-9][0-9]{9}"
            maxLength={10}
            required
          />

          <select
            name="accidentType"
            required
            defaultValue=""
          >
            <option value="" disabled>
              Select Accident Type
            </option>

            <option>Vehicle Accident</option>
            <option>Bike Accident</option>
            <option>Car Accident</option>
            <option>Pedestrian Accident</option>
            <option>Other</option>

          </select>

          <input
            type="datetime-local"
            name="accidentDate"
            required
          />

          <div className="location-field">

            <input
              type="text"
              name="location"
              placeholder="Enter Accident Location"
              value={location}
              onChange={e => setLocation(e.target.value)}
              required
            />

            <button
              type="button"
              onClick={getGPSLocation}
            >
              📍 Get My Location
            </button>

          </div>

          <textarea
            name="description"
            placeholder="Describe the accident..."
            required
            minLength={5}
          />

          <button
            type="submit"
            disabled={loading}
          >
            {loading
              ? 'Submitting...'
              : 'Submit Accident Report'}
          </button>

        </form>

        {/* SUCCESS CARD */}
        {referenceId && (

          <div className="success-card">

            <div className="success-icon">✅</div>

            <h3>Accident Report Submitted!</h3>

            <p>{successMessage}</p>

            <div className="reference-box">

              <p>Your Reference ID</p>

              <h2>{referenceId}</h2>

              <button
                type="button"
                onClick={copyReferenceId}
              >
                {copied
                  ? '✓ Copied!'
                  : '📋 Copy Reference ID'}
              </button>

            </div>

            <p className="save-hint">
              🔒 Save your Reference ID safely.
            </p>

            <a href="#track" className="primary">
              Track Your Report →
            </a>

          </div>

        )}

      </section>

      {/* FOOTER */}
      <footer>
        © 2026 LIFE-LINK | Road Safety Platform
      </footer>

    </div>
  )
}

export default App