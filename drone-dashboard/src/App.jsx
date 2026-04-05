import React, { useState, useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import DroneModel from './components/DroneModel';
import { useDroneStore } from './store';

// 💡 سحب المكتبة من المتصفح مباشرة (بدون أي أخطاء Vite)
const mqtt = window.mqtt;

function App() {
  const [isConnected, setIsConnected] = useState(false);
  const clientRef = useRef(null); 
  
  const updateTelemetry = useDroneStore((state) => state.updateTelemetry);
  const telemetry = useDroneStore();

  const TELEMETRY_TOPIC = 'fcicu/smartsoc/drone/telemetry';
  const COMMAND_TOPIC = 'fcicu/smartsoc/drone/command';

  const connectMQTT = () => {
    // ⚠️ لا تنسَ: هنا تضع الرابط الذي نسخته من صورتك السابقة
    const brokerUrl = 'wss://e964a42ba6594042a39cf4154b3fb1a6.s1.eu.hivemq.cloud:8884/mqtt';
    
    // ⚠️ لا تنسَ: ضع اسم المستخدم وكلمة المرور الحقيقية هنا
    const options = {
      username: 'اكتب_اسم_المستخدم_هنا', 
      password: 'اكتب_كلمة_المرور_هنا',
      clientId: 'SmartSOC_Dashboard_' + Math.random().toString(16).substr(2, 8)
    };

    updateTelemetry({ status: 'CONNECTING...' });
    
    const client = mqtt.connect(brokerUrl, options);

    client.on('connect', () => {
      console.log('Connected to Private HiveMQ Cloud!');
      setIsConnected(true);
      updateTelemetry({ status: 'SECURE CLOUD LINK 🟢' }); 
      clientRef.current = client;

      client.subscribe(TELEMETRY_TOPIC, (err) => {
        if (!err) console.log('Subscribed to Telemetry Topic');
      });
    });

    client.on('message', (topic, message) => {
      if (topic === TELEMETRY_TOPIC) {
        try {
          const data = message.toString().trim().split(',').map(Number);
          if (data.length >= 3 && !isNaN(data[0])) {
            updateTelemetry({ 
              pitch: data[0] || 0, 
              roll: data[1] || 0, 
              yaw: data[2] || 0,
              battery: data[3] !== undefined && !isNaN(data[3]) ? data[3] : telemetry.battery,
              wifi: data[4] !== undefined && !isNaN(data[4]) ? data[4] : telemetry.wifi,
              altitude: data[5] !== undefined && !isNaN(data[5]) ? data[5] : telemetry.altitude,
            });
          }
        } catch (e) { console.log("Parsing Error", e); }
      }
    });

    client.on('error', (err) => {
      console.error('MQTT Connection Error: ', err);
      client.end();
    });

    client.on('close', () => {
      setIsConnected(false);
      updateTelemetry({ status: 'DISCONNECTED' });
    });
  };

  const sendCommand = (command) => {
    if (!isConnected || !clientRef.current) {
      alert("الرجاء الاتصال بالسحابة أولاً!");
      return;
    }
    clientRef.current.publish(COMMAND_TOPIC, command);
    console.log("Command Sent via MQTT:", command);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', backgroundColor: '#121212', color: '#e0e0e0', fontFamily: 'Segoe UI, Tahoma, Geneva, Verdana, sans-serif' }} dir="ltr">
      
      {/* Top Status Bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', padding: '15px 30px', backgroundColor: '#1e1e1e', borderBottom: '2px solid #333' }}>
        <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#2196f3' }}>
          ☁️ Smart SOC Drone Control (Secure Cloud)
        </div>
        <div style={{ display: 'flex', gap: '25px', fontSize: '16px' }}>
          <span>4G Signal: <strong style={{ color: telemetry.wifi > 50 ? '#4caf50' : '#ff9800' }}>{telemetry.wifi}%</strong></span>
          <span>Battery: <strong style={{ color: telemetry.battery > 30 ? '#4caf50' : '#f44336' }}>{telemetry.battery}%</strong></span>
          <span>Altitude: <strong>{telemetry.altitude} m</strong></span>
          <span>Status: <strong style={{ color: isConnected ? '#4caf50' : '#ffeb3b' }}>{telemetry.status}</strong></span>
        </div>
      </div>

      <div style={{ display: 'flex', flex: 1 }}>
        
        {/* Left Control Panel */}
        <div style={{ width: '320px', padding: '20px', backgroundColor: '#1a1a1a', borderRight: '1px solid #333', display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          <button onClick={connectMQTT} style={{ padding: '15px', backgroundColor: isConnected ? '#2e7d32' : '#9c27b0', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '16px', fontWeight: 'bold', transition: '0.3s' }}>
            {isConnected ? 'Secure Link Active 🟢' : 'Connect to Private Cloud 🌐'}
          </button>

          {/* Telemetry Data */}
          <div style={{ backgroundColor: '#252525', padding: '15px', borderRadius: '8px', fontSize: '14px' }}>
            <h4 style={{ margin: '0 0 10px 0', color: '#90caf9', borderBottom: '1px solid #444', paddingBottom: '5px' }}>Live Telemetry</h4>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}><p>Pitch (X):</p> <p>{telemetry.pitch.toFixed(2)}</p></div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}><p>Roll (Z):</p> <p>{telemetry.roll.toFixed(2)}</p></div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}><p>Yaw (Y):</p> <p>{telemetry.yaw.toFixed(2)}</p></div>
          </div>

          {/* Takeoff & Land */}
          <div style={{ display: 'flex', gap: '10px' }}>
            <button onClick={() => sendCommand('TAKEOFF')} style={{ flex: 1, padding: '15px', backgroundColor: '#4caf50', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }}>TAKEOFF ⬆️</button>
            <button onClick={() => sendCommand('LAND')} style={{ flex: 1, padding: '15px', backgroundColor: '#f44336', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }}>LAND ⬇️</button>
          </div>

          {/* D-Pad Controls */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px', marginTop: '10px' }}>
            <div></div>
            <button onMouseDown={() => sendCommand('FORWARD')} onMouseUp={() => sendCommand('STOP')} style={btnStyle}>FWD</button>
            <div></div>
            <button onMouseDown={() => sendCommand('LEFT')} onMouseUp={() => sendCommand('STOP')} style={btnStyle}>LEFT</button>
            <button onMouseDown={() => sendCommand('HOVER')} style={{...btnStyle, backgroundColor: '#555', color: '#ccc'}}>HOVER</button>
            <button onMouseDown={() => sendCommand('RIGHT')} onMouseUp={() => sendCommand('STOP')} style={btnStyle}>RIGHT</button>
            <div></div>
            <button onMouseDown={() => sendCommand('BACKWARD')} onMouseUp={() => sendCommand('STOP')} style={btnStyle}>BWD</button>
            <div></div>
          </div>

        </div>

        {/* 3D View */}
        <div style={{ flex: 1, position: 'relative' }}>
          <Canvas camera={{ position: [0, 5, 8], fov: 50 }}>
            <ambientLight intensity={0.6} />
            <directionalLight position={[10, 10, 10]} intensity={1.5} />
            <DroneModel />
            <OrbitControls enablePan={false} />
          </Canvas>
          
          <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', pointerEvents: 'none', color: 'rgba(255,255,255,0.1)', fontSize: '80px' }}>
            +
          </div>
        </div>

      </div>
    </div>
  );
}

const btnStyle = {
  padding: '15px 5px',
  backgroundColor: '#333',
  color: 'white',
  border: '1px solid #555',
  borderRadius: '8px',
  cursor: 'pointer',
  fontWeight: 'bold',
  userSelect: 'none' 
};

export default App;