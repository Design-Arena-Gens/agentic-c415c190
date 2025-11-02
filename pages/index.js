import { useState, useEffect } from 'react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { Droplets, ThermometerSun, Wind, Activity, Wifi, Battery, AlertTriangle, Power } from 'lucide-react'

export default function Dashboard() {
  const [selectedNode, setSelectedNode] = useState('node1')
  const [sensorData, setSensorData] = useState({
    node1: {
      name: 'Farm Node 1',
      location: 'Upper Terrace - Hill Sector A',
      soilMoisture: 45,
      temperature: 28,
      humidity: 65,
      waterLevel: 75,
      batteryLevel: 85,
      signalStrength: -68,
      irrigationStatus: 'OFF',
      lastUpdate: new Date().toISOString(),
      alerts: []
    },
    node2: {
      name: 'Farm Node 2',
      location: 'Mid Terrace - Hill Sector B',
      soilMoisture: 25,
      temperature: 30,
      humidity: 58,
      waterLevel: 45,
      batteryLevel: 72,
      signalStrength: -75,
      irrigationStatus: 'ON',
      lastUpdate: new Date().toISOString(),
      alerts: ['Low soil moisture detected', 'Irrigation activated']
    },
    node3: {
      name: 'Farm Node 3',
      location: 'Lower Terrace - Hill Sector C',
      soilMoisture: 60,
      temperature: 26,
      humidity: 70,
      waterLevel: 90,
      batteryLevel: 90,
      signalStrength: -62,
      irrigationStatus: 'OFF',
      lastUpdate: new Date().toISOString(),
      alerts: []
    }
  })

  const [historicalData] = useState([
    { time: '00:00', soilMoisture: 50, temperature: 24, humidity: 68 },
    { time: '04:00', soilMoisture: 42, temperature: 23, humidity: 72 },
    { time: '08:00', soilMoisture: 35, temperature: 26, humidity: 65 },
    { time: '12:00', soilMoisture: 28, temperature: 30, humidity: 58 },
    { time: '16:00', soilMoisture: 32, temperature: 29, humidity: 60 },
    { time: '20:00', soilMoisture: 45, temperature: 27, humidity: 66 },
  ])

  useEffect(() => {
    const interval = setInterval(() => {
      setSensorData(prev => {
        const updated = { ...prev }
        Object.keys(updated).forEach(nodeKey => {
          const node = updated[nodeKey]
          node.soilMoisture = Math.max(20, Math.min(80, node.soilMoisture + (Math.random() - 0.5) * 3))
          node.temperature = Math.max(20, Math.min(35, node.temperature + (Math.random() - 0.5) * 0.5))
          node.humidity = Math.max(40, Math.min(90, node.humidity + (Math.random() - 0.5) * 2))
          node.lastUpdate = new Date().toISOString()

          if (node.soilMoisture < 30 && node.waterLevel > 20) {
            node.irrigationStatus = 'ON'
            if (!node.alerts.includes('Low soil moisture - Auto irrigation started')) {
              node.alerts = ['Low soil moisture - Auto irrigation started', ...node.alerts.slice(0, 2)]
            }
          } else if (node.soilMoisture > 55) {
            node.irrigationStatus = 'OFF'
          }

          if (node.waterLevel < 30 && !node.alerts.some(a => a.includes('Low water'))) {
            node.alerts = ['Low water level in tank', ...node.alerts.slice(0, 2)]
          }
        })
        return updated
      })
    }, 3000)

    return () => clearInterval(interval)
  }, [])

  const currentNode = sensorData[selectedNode]

  const toggleIrrigation = () => {
    setSensorData(prev => ({
      ...prev,
      [selectedNode]: {
        ...prev[selectedNode],
        irrigationStatus: prev[selectedNode].irrigationStatus === 'ON' ? 'OFF' : 'ON',
        alerts: [`Irrigation manually ${prev[selectedNode].irrigationStatus === 'ON' ? 'stopped' : 'started'}`, ...prev[selectedNode].alerts.slice(0, 2)]
      }
    }))
  }

  const getSignalStatus = (rssi) => {
    if (rssi > -70) return { label: 'Excellent', color: 'text-green-500' }
    if (rssi > -80) return { label: 'Good', color: 'text-yellow-500' }
    return { label: 'Fair', color: 'text-orange-500' }
  }

  const getBatteryColor = (level) => {
    if (level > 60) return 'text-green-500'
    if (level > 30) return 'text-yellow-500'
    return 'text-red-500'
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50">
      <header className="bg-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-green-700">🌱 Smart Agriculture IoT</h1>
              <p className="text-sm text-gray-600">LoRa-Based Monitoring for Hilly Regions</p>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-500">Smart India Hackathon 2025</p>
              <p className="text-xs text-gray-400">Real-time Dashboard</p>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4 text-gray-800">Select Farm Node</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {Object.keys(sensorData).map(nodeKey => (
              <button
                key={nodeKey}
                onClick={() => setSelectedNode(nodeKey)}
                className={`p-4 rounded-lg border-2 transition-all ${
                  selectedNode === nodeKey
                    ? 'border-green-500 bg-green-50'
                    : 'border-gray-200 hover:border-green-300'
                }`}
              >
                <div className="font-semibold text-gray-800">{sensorData[nodeKey].name}</div>
                <div className="text-sm text-gray-600">{sensorData[nodeKey].location}</div>
                <div className="flex items-center justify-between mt-2">
                  <span className={`text-xs ${sensorData[nodeKey].irrigationStatus === 'ON' ? 'text-blue-600' : 'text-gray-500'}`}>
                    {sensorData[nodeKey].irrigationStatus === 'ON' ? '💧 Irrigating' : '⏸️ Idle'}
                  </span>
                  <span className="text-xs text-gray-500">
                    {sensorData[nodeKey].soilMoisture.toFixed(0)}% moisture
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h2 className="text-2xl font-bold text-gray-800">{currentNode.name}</h2>
              <p className="text-gray-600">{currentNode.location}</p>
              <p className="text-xs text-gray-500 mt-1">
                Last updated: {new Date(currentNode.lastUpdate).toLocaleTimeString()}
              </p>
            </div>
            <div className="flex gap-4">
              <div className="text-center">
                <Wifi className={getSignalStatus(currentNode.signalStrength).color} size={24} />
                <p className="text-xs mt-1">{getSignalStatus(currentNode.signalStrength).label}</p>
                <p className="text-xs text-gray-500">{currentNode.signalStrength} dBm</p>
              </div>
              <div className="text-center">
                <Battery className={getBatteryColor(currentNode.batteryLevel)} size={24} />
                <p className="text-xs mt-1">{currentNode.batteryLevel}%</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
              <div className="flex items-center justify-between">
                <Droplets className="text-blue-600" size={32} />
                <div className="text-right">
                  <p className="text-2xl font-bold text-blue-700">{currentNode.soilMoisture.toFixed(1)}%</p>
                  <p className="text-sm text-gray-600">Soil Moisture</p>
                </div>
              </div>
            </div>

            <div className="bg-orange-50 rounded-lg p-4 border border-orange-200">
              <div className="flex items-center justify-between">
                <ThermometerSun className="text-orange-600" size={32} />
                <div className="text-right">
                  <p className="text-2xl font-bold text-orange-700">{currentNode.temperature.toFixed(1)}°C</p>
                  <p className="text-sm text-gray-600">Temperature</p>
                </div>
              </div>
            </div>

            <div className="bg-green-50 rounded-lg p-4 border border-green-200">
              <div className="flex items-center justify-between">
                <Wind className="text-green-600" size={32} />
                <div className="text-right">
                  <p className="text-2xl font-bold text-green-700">{currentNode.humidity.toFixed(1)}%</p>
                  <p className="text-sm text-gray-600">Humidity</p>
                </div>
              </div>
            </div>

            <div className="bg-cyan-50 rounded-lg p-4 border border-cyan-200">
              <div className="flex items-center justify-between">
                <Activity className="text-cyan-600" size={32} />
                <div className="text-right">
                  <p className="text-2xl font-bold text-cyan-700">{currentNode.waterLevel.toFixed(0)}%</p>
                  <p className="text-sm text-gray-600">Water Tank</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg p-6 text-white">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xl font-semibold mb-2">Irrigation Control</h3>
                <p className="text-blue-100">Current Status: {currentNode.irrigationStatus}</p>
              </div>
              <button
                onClick={toggleIrrigation}
                className={`px-6 py-3 rounded-lg font-semibold transition-all flex items-center gap-2 ${
                  currentNode.irrigationStatus === 'ON'
                    ? 'bg-red-500 hover:bg-red-600'
                    : 'bg-green-500 hover:bg-green-600'
                }`}
              >
                <Power size={20} />
                {currentNode.irrigationStatus === 'ON' ? 'Stop Irrigation' : 'Start Irrigation'}
              </button>
            </div>
          </div>
        </div>

        {currentNode.alerts.length > 0 && (
          <div className="bg-white rounded-lg shadow-md p-6 mb-6">
            <h3 className="text-xl font-semibold mb-4 text-gray-800 flex items-center gap-2">
              <AlertTriangle className="text-yellow-500" />
              Recent Alerts
            </h3>
            <div className="space-y-2">
              {currentNode.alerts.map((alert, idx) => (
                <div key={idx} className="bg-yellow-50 border border-yellow-200 rounded p-3 text-sm">
                  {alert}
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-xl font-semibold mb-4 text-gray-800">24-Hour Soil Moisture Trend</h3>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={historicalData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="time" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="soilMoisture" stroke="#3b82f6" name="Soil Moisture %" />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-xl font-semibold mb-4 text-gray-800">Temperature & Humidity Trends</h3>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={historicalData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="time" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="temperature" stroke="#f97316" name="Temperature °C" />
                <Line type="monotone" dataKey="humidity" stroke="#10b981" name="Humidity %" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="mt-6 bg-white rounded-lg shadow-md p-6">
          <h3 className="text-xl font-semibold mb-4 text-gray-800">System Architecture</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="border-l-4 border-green-500 pl-4">
              <h4 className="font-semibold text-gray-700 mb-2">📡 LoRa Network</h4>
              <p className="text-sm text-gray-600">
                Long-range wireless communication covering up to 10km in hilly terrain, enabling connectivity where cellular networks fail.
              </p>
            </div>
            <div className="border-l-4 border-blue-500 pl-4">
              <h4 className="font-semibold text-gray-700 mb-2">🎛️ Arduino Nodes</h4>
              <p className="text-sm text-gray-600">
                Each farm node uses Arduino to collect soil moisture, temperature, humidity, and water level data from sensors.
              </p>
            </div>
            <div className="border-l-4 border-purple-500 pl-4">
              <h4 className="font-semibold text-gray-700 mb-2">☁️ Cloud Dashboard</h4>
              <p className="text-sm text-gray-600">
                Real-time data visualization with automated alerts, remote irrigation control, and historical trend analysis.
              </p>
            </div>
          </div>
          <div className="mt-6 bg-green-50 border border-green-200 rounded-lg p-4">
            <h4 className="font-semibold text-green-800 mb-2">💡 Smart Irrigation Logic</h4>
            <p className="text-sm text-gray-700">
              When soil moisture drops below 30%, the system automatically activates irrigation (if water is available).
              When moisture reaches 55%, irrigation stops. Farmers receive SMS alerts for critical conditions like low water levels or sensor failures.
            </p>
          </div>
        </div>
      </main>

      <footer className="bg-white border-t mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="text-center text-gray-600">
            <p className="font-semibold">Smart India Hackathon 2025</p>
            <p className="text-sm">Smart Agriculture for Hilly Regions - LoRa + Arduino IoT Solution</p>
            <p className="text-xs mt-2 text-gray-500">Empowering farmers with affordable, scalable, and reliable irrigation automation</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
