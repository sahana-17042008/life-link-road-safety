
import { useEffect, useState } from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabase } from './lib/supabase'
import Login from './Login'
import './App.css'

type IncidentStatus =
  | 'Report Received'
  | 'Under Review'
  | 'Ambulance Assigned (Simulated)'
  | 'Response Completed (Demo)'

type Incident = {
  id: string
  location: string
  category: string
  status: IncidentStatus
}
type Ambulance = {
  ambulance_id: string
  vehicle_name: string
  status: string
  current_location: string | null
}
type Hospital = {
  hospital_id: string
  hospital_name: string
  location: string | null
  available_beds: number | null
  status: string
}
function App() {
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(true)
  const [dataLoading, setDataLoading] = useState(false)
  const [error, setError] = useState('')
  const [incidents, setIncidents] = useState<Incident[]>([])
  const [ambulances, setAmbulances] = useState<Ambulance[]>([])
  const [hospitals, setHospitals] = useState<Hospital[]>([])

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
      setLoading(false)
    })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession)
      setLoading(false)
    })

    return () => subscription.unsubscribe()
  }, [])

  useEffect(() => {
    if (!session) return

    async function fetchIncidents() {
      setDataLoading(true)
      setError('')

      const { data, error } = await supabase
        .from('incidents')
        .select('report_id, location, category, status')
        .order('created_at', { ascending: false })

      if (error) {
        setError(error.message)
      } else {
        setIncidents(
          (data ?? []).map((item) => ({
            id: item.report_id,
            location: item.location ?? 'Not provided',
            category: item.category ?? 'Not specified',
            status: item.status as IncidentStatus,
          }))
        )
      }
const { data: ambulanceData, error: ambulanceError } = await supabase
  .from('ambulances')
  .select('ambulance_id, vehicle_name, status, current_location')

if (ambulanceError) {
  setError(ambulanceError.message)
} else {
  setAmbulances(ambulanceData ?? [])
}
const { data: hospitalData, error: hospitalError } = await supabase
  .from('hospitals')
  .select('hospital_id, hospital_name, location, available_beds, status')

if (hospitalError) {
  setError(hospitalError.message)
} else {
  setHospitals(hospitalData ?? [])
}
      setDataLoading(false)
    }

    fetchIncidents()
  }, [session])

  const updateStatus = async (
    id: string,
    newStatus: IncidentStatus
  ) => {
    setError('')

    const { error } = await supabase
      .from('incidents')
      .update({ status: newStatus })
      .eq('report_id', id)

    if (error) {
      setError(error.message)
      return
    }

    setIncidents((previous) =>
      previous.map((incident) =>
        incident.id === id
          ? { ...incident, status: newStatus }
          : incident
      )
    )
  }

  const logout = async () => {
    await supabase.auth.signOut()
  }

  if (loading) {
    return <h2>Loading LIFE-LINK...</h2>
  }

  if (!session) {
    return <Login />
  }

  const underReview = incidents.filter(
    (incident) => incident.status === 'Under Review'
  ).length

  return (
    <div style={{ minHeight: '100vh', background: '#f3f5f9', color: '#172033', fontFamily: 'Arial, sans-serif' }}>
      <header style={{ background: '#14243a', color: 'white', padding: '20px 30px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ margin: 0 }}>🚑 LIFE-LINK</h1>
          <p style={{ margin: '6px 0 0', color: '#cbd5e1' }}>Emergency Response Coordination</p>
        </div>
        <button onClick={logout} style={{ padding: '10px 18px', background: '#e65353', color: 'white', border: 0, borderRadius: 6, cursor: 'pointer' }}>
          Logout
        </button>
      </header>

      <main style={{ padding: '30px', maxWidth: '1200px', margin: 'auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
          <div>
            <h2>Emergency Control Dashboard</h2>
            <p style={{ color: '#68758a' }}>Welcome, Operator!</p>
          </div>
          <span style={{ background: '#fff0d6', color: '#9a6200', padding: '9px 15px', borderRadius: 20, height: 'fit-content' }}>
            DEMO MODE
          </span>
        </div>

        <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: 18, margin: '25px 0' }}>
          {[
            { title: 'Total Incidents', value: incidents.length },
            { title: 'Under Review', value: underReview },
            { title: 'Ambulances Available', value: ambulances.filter((ambulance) => ambulance.status === 'Available').length },
            { title: 'Demo Hospitals', value: hospitals.length },
          ].map((card) => (
            <div key={card.title} style={{ background: 'white', padding: 22, borderRadius: 12 }}>
              <p style={{ color: '#68758a' }}>{card.title}</p>
              <h2 style={{ fontSize: 30 }}>{card.value}</h2>
            </div>
          ))}
        </section>

        <section style={{ background: 'white', padding: 22, borderRadius: 12, overflowX: 'auto' }}>
          <h2>Incident Management</h2>
          <p style={{ color: '#68758a' }}>Review demo incidents and update their status.</p>

          {dataLoading && <p>Loading incidents...</p>}

          {error && (
            <p style={{ color: 'red' }}>Error: {error}</p>
          )}

          {!dataLoading && incidents.length === 0 && !error && (
            <p>No incidents found.</p>
          )}

          <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 650, textAlign: 'left' }}>
            <thead>
              <tr style={{ background: '#f3f5f9' }}>
                <th style={{ padding: 13 }}>Report ID</th>
                <th style={{ padding: 13 }}>Location</th>
                <th style={{ padding: 13 }}>Incident Type</th>
                <th style={{ padding: 13 }}>Status</th>
              </tr>
            </thead>
            <tbody>
              {incidents.map((incident) => (
                <tr key={incident.id} style={{ borderBottom: '1px solid #e5e9f0' }}>
                  <td style={{ padding: 13 }}>{incident.id}</td>
                  <td style={{ padding: 13 }}>{incident.location}</td>
                  <td style={{ padding: 13 }}>{incident.category}</td>
                  <td style={{ padding: 13 }}>
                    <select
                      value={incident.status}
                      onChange={(event) =>
                        updateStatus(
                          incident.id,
                          event.target.value as IncidentStatus
                        )
                      }
                      style={{ padding: 9, borderRadius: 6, border: '1px solid #ccd3df', maxWidth: 230 }}
                    >
                      <option>Report Received</option>
                      <option>Under Review</option>
                      <option>Ambulance Assigned (Simulated)</option>
                      <option>Response Completed (Demo)</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section style={{
  background: 'white',
  padding: 22,
  borderRadius: 12,
  marginTop: 22,
  overflowX: 'auto'
}}>
  <h2>Hospital Management</h2>
  <p>Demo hospital availability details.</p>

  {hospitals.length === 0 && (
    <p>No demo hospitals found.</p>
  )}

  <table style={{
    width: '100%',
    borderCollapse: 'collapse',
    minWidth: 600,
    textAlign: 'left'
  }}>
    <thead>
      <tr style={{ background: '#f3f5f9' }}>
        <th style={{ padding: 13 }}>Hospital ID</th>
        <th style={{ padding: 13 }}>Hospital Name</th>
        <th style={{ padding: 13 }}>Location</th>
        <th style={{ padding: 13 }}>Available Beds</th>
        <th style={{ padding: 13 }}>Status</th>
      </tr>
    </thead>

    <tbody>
      {hospitals.map((hospital) => (
        <tr
          key={hospital.hospital_id}
          style={{ borderBottom: '1px solid #e5e9f0' }}
        >
          <td style={{ padding: 13 }}>{hospital.hospital_id}</td>
          <td style={{ padding: 13 }}>{hospital.hospital_name}</td>
          <td style={{ padding: 13 }}>{hospital.location ?? 'Not provided'}</td>
          <td style={{ padding: 13 }}>{hospital.available_beds ?? 'Not provided'}</td>
          <td style={{ padding: 13 }}>{hospital.status}</td>
        </tr>
      ))}
    </tbody>
  </table>
</section>

        <p style={{ textAlign: 'center', color: '#68758a', fontSize: 13, marginTop: 30 }}>
          Hackathon prototype using fictional data. Does not contact emergency services or dispatch real ambulances.
        </p>
      </main>
    </div>
  )
}

export default App
