'use client';

import React, { useState, useEffect, useRef } from 'react';
import {
  Shield,
  Radio,
  Flame,
  Zap,
  Target,
  Send,
  Sparkles,
  Volume2,
  VolumeX,
  Play,
  RotateCcw,
  CheckCircle,
  Clock,
  Terminal,
  Crosshair,
} from 'lucide-react';
import { DepartmentKey, StationData } from './types';
import { StationDrawer } from './station-drawer';

interface MiniMilitiaOfficeProps {
  stations: StationData[];
  onStationSelect?: (station: StationData) => void;
}

interface SoldierState {
  x: number; // 0 to 100%
  y: number; // 0 to 100%
  targetRoom: DepartmentKey | 'hq' | 'comms';
  isMoving: boolean;
  carryingEnvelope: boolean;
  direction: 'left' | 'right';
  taskNote?: string;
}

export function MiniMilitiaOffice({ stations, onStationSelect }: MiniMilitiaOfficeProps) {
  const [selectedStation, setSelectedStation] = useState<StationData | null>(null);
  const [battleStationsMode, setBattleStationsMode] = useState(false);
  const [tick, setTick] = useState(0);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [logs, setLogs] = useState<string[]>([
    'HQ Commander: All 5 department bunkers armed and operational.',
    'Lead Recon Scout: Scraping & qualifying incoming CRM pipeline.',
    'Support Sentry: Shield generator charged at 100%.',
  ]);

  // Courier soldier patrol state
  const [soldier, setSoldier] = useState<SoldierState>({
    x: 50,
    y: 50,
    targetRoom: 'hq',
    isMoving: false,
    carryingEnvelope: false,
    direction: 'right',
  });

  // Room coordinates on the Mini Militia map (%)
  const roomCoords: Record<DepartmentKey | 'hq' | 'comms', { x: number; y: number; name: string }> = {
    hq: { x: 50, y: 50, name: 'Central Command Bunker (Supervisor)' },
    supervisor: { x: 50, y: 50, name: 'Central Command Bunker (Supervisor)' },
    reception: { x: 50, y: 88, name: 'Intake Reception Gate' },
    leads: { x: 20, y: 25, name: 'Growth Armory (Lead Qualifier)' },
    support: { x: 80, y: 25, name: 'Support Defense Bunker (Analyst)' },
    onboarding: { x: 20, y: 75, name: 'Engineering Launchpad (Onboarding)' },
    comms: { x: 80, y: 75, name: 'Radio Tower (Voice AI Telephony)' },
  };

  // Agent dialogue speech bubbles
  const [bubbles, setBubbles] = useState<Record<string, string>>({
    supervisor: '⚡ Directing tactical workflow council...',
    leads: '🎯 Lead enriched from HubSpot!',
    support: '🛡️ Defense grid holding — ticket resolved',
    onboarding: '🚀 Launching Asana project milestone',
    comms: '🎙️ Radio incoming: Table for 4 reserved',
  });

  // Animation heartbeat
  useEffect(() => {
    const timer = setInterval(() => {
      setTick((t) => (t + 1) % 1000);
    }, 100);
    return () => clearInterval(timer);
  }, []);

  // Cycle speech bubbles occasionally for lively game atmosphere
  useEffect(() => {
    const phrases: Record<string, string[]> = {
      supervisor: [
        '⚡ Directing tactical workflow council...',
        '🎖️ Approving Tier-1 outreach payload...',
        '📊 Work units verified: 184 delivered',
        '🔒 RLS security barrier locked',
      ],
      leads: [
        '🎯 Lead enriched from HubSpot!',
        '🔍 Scraping CEO contact metadata...',
        '📨 High-intent score: 94/100',
        '⚡ Draft queued for review',
      ],
      support: [
        '🛡️ Defense grid holding — ticket resolved',
        '📖 Citing verified knowledge base #4092',
        '🚫 Refund attempt deflected safely',
        '✅ Customer sentiment positive (+92)',
      ],
      onboarding: [
        '🚀 Launching Asana project milestone',
        '📋 Depository settlement confirmed ($2,500)',
        '📦 Blueprint provisioned in 3.2s',
        '🤝 Client kickoff invites broadcasted',
      ],
      comms: [
        '🎙️ Radio incoming: Table for 4 reserved',
        '📞 Polly Neural voice synthesis 120ms',
        '⚡ Vapi function call: reserve_table executed',
        '⭐ Sentiment 98% positive — call ended',
      ],
    };

    const bubbleInterval = setInterval(() => {
      const keys = ['supervisor', 'leads', 'support', 'onboarding', 'comms'];
      const randomKey = keys[Math.floor(Math.random() * keys.length)];
      const randomPhrases = phrases[randomKey];
      const newPhrase = randomPhrases[Math.floor(Math.random() * randomPhrases.length)];
      setBubbles((prev) => ({ ...prev, [randomKey]: newPhrase }));
    }, 3500);

    return () => clearInterval(bubbleInterval);
  }, []);

  // Deploy soldier courier to walk to a room
  const deploySoldier = (target: DepartmentKey | 'comms') => {
    const dest = roomCoords[target];
    const roomName = dest.name;

    setLogs((prev) => [
      `[TACTICAL DISPATCH] Soldier deployed to ${roomName} with high-priority dossier!`,
      ...prev.slice(0, 5),
    ]);

    setSoldier((prev) => ({
      ...prev,
      targetRoom: target,
      isMoving: true,
      carryingEnvelope: true,
      direction: dest.x > prev.x ? 'right' : 'left',
      taskNote: `Delivering to ${target.toUpperCase()}`,
    }));

    // Step-by-step movement
    const startX = soldier.x;
    const startY = soldier.y;
    const endX = dest.x;
    const endY = dest.y;
    let step = 0;
    const totalSteps = 25;

    const moveTimer = setInterval(() => {
      step++;
      const progress = step / totalSteps;
      const currentX = startX + (endX - startX) * progress;
      const currentY = startY + (endY - startY) * progress;

      setSoldier({
        x: currentX,
        y: currentY,
        targetRoom: target,
        isMoving: true,
        carryingEnvelope: true,
        direction: endX >= startX ? 'right' : 'left',
        taskNote: `Delivering to ${target.toUpperCase()}`,
      });

      if (step >= totalSteps) {
        clearInterval(moveTimer);
        setSoldier({
          x: endX,
          y: endY,
          targetRoom: target,
          isMoving: false,
          carryingEnvelope: false,
          direction: endX >= startX ? 'right' : 'left',
          taskNote: undefined,
        });

        setLogs((prev) => [
          `[MISSION COMPLETE] Document successfully delivered to ${roomName}!`,
          ...prev.slice(0, 5),
        ]);

        // Auto return to HQ after 2 seconds
        setTimeout(() => {
          returnToHq(endX, endY);
        }, 2000);
      }
    }, 40);
  };

  const returnToHq = (fromX: number, fromY: number) => {
    const endX = 50;
    const endY = 50;
    let step = 0;
    const totalSteps = 25;

    setSoldier((prev) => ({
      ...prev,
      isMoving: true,
      carryingEnvelope: false,
      direction: endX >= fromX ? 'right' : 'left',
      taskNote: 'Returning to HQ',
    }));

    const moveTimer = setInterval(() => {
      step++;
      const progress = step / totalSteps;
      const currentX = fromX + (endX - fromX) * progress;
      const currentY = fromY + (endY - fromY) * progress;

      setSoldier({
        x: currentX,
        y: currentY,
        targetRoom: 'hq',
        isMoving: true,
        carryingEnvelope: false,
        direction: endX >= fromX ? 'right' : 'left',
        taskNote: 'Returning to HQ',
      });

      if (step >= totalSteps) {
        clearInterval(moveTimer);
        setSoldier({
          x: endX,
          y: endY,
          targetRoom: 'hq',
          isMoving: false,
          carryingEnvelope: false,
          direction: 'right',
          taskNote: undefined,
        });
      }
    }, 40);
  };

  const handleRoomClick = (key: DepartmentKey) => {
    const station = stations.find((s) => s.key === key);
    if (station) {
      setSelectedStation(station);
      if (onStationSelect) onStationSelect(station);
    }
  };

  return (
    <div className={`mini-militia-container ${battleStationsMode ? 'battle-alarm-active' : ''}`}>
      {/* Game Tactical Command HUD Bar */}
      <div className="game-hud-bar">
        <div className="hud-title-wrap">
          <div className="radar-ping">
            <span className="ping-ring" />
            <Crosshair size={18} className="crosshair-icon" />
          </div>
          <div>
            <h3>RELAY COMBAT HQ — 2D TACTICAL BATTLE MAP</h3>
            <span className="hud-sub">Mini Militia Simulation Protocol · 5 Live Department Garrisons</span>
          </div>
        </div>

        <div className="hud-actions">
          <button
            type="button"
            className={`btn-hud ${battleStationsMode ? 'btn-alarm-active' : ''}`}
            onClick={() => setBattleStationsMode(!battleStationsMode)}
            title="Toggle Tactical Siren & Combat Red Lights"
          >
            <Flame size={14} />
            <span>{battleStationsMode ? 'DEFCON 1 ALARM' : 'NORMAL STATUS'}</span>
          </button>

          <button
            type="button"
            className="btn-hud"
            onClick={() => setSoundEnabled(!soundEnabled)}
            title="Toggle Battlefield Comms Audio"
          >
            {soundEnabled ? <Volume2 size={14} /> : <VolumeX size={14} />}
            <span>{soundEnabled ? 'FX ON' : 'MUTED'}</span>
          </button>
        </div>
      </div>

      {/* Dispatch Controls Ribbon */}
      <div className="game-dispatch-ribbon">
        <span className="dispatch-label">QUICK COURIER SORTIE:</span>
        <button
          type="button"
          className="btn-sortie btn-leads"
          onClick={() => deploySoldier('leads')}
          disabled={soldier.isMoving}
        >
          <Target size={14} />
          <span>Dispatch to Leads Armory</span>
        </button>

        <button
          type="button"
          className="btn-sortie btn-support"
          onClick={() => deploySoldier('support')}
          disabled={soldier.isMoving}
        >
          <Shield size={14} />
          <span>Dispatch to Support Bunker</span>
        </button>

        <button
          type="button"
          className="btn-sortie btn-onboarding"
          onClick={() => deploySoldier('onboarding')}
          disabled={soldier.isMoving}
        >
          <Sparkles size={14} />
          <span>Dispatch to Launchpad</span>
        </button>

        <button
          type="button"
          className="btn-sortie btn-comms"
          onClick={() => deploySoldier('comms')}
          disabled={soldier.isMoving}
        >
          <Radio size={14} />
          <span>Dispatch to Radio Tower</span>
        </button>
      </div>

      {/* Main 2D Mini Militia Game Map Viewport */}
      <div className="militia-map-viewport">
        {/* Camo Grid Background & Floor Lines */}
        <div className="map-grid-overlay" />
        <div className="map-metal-plates" />

        {/* Hazard Caution Border Lines */}
        <div className="hazard-stripe hazard-top" />
        <div className="hazard-stripe hazard-bottom" />

        {/* Connecting Floor Pathways & Data Cables */}
        <svg className="pathway-svg" viewBox="0 0 100 100" preserveAspectRatio="none">
          {/* Pathway to Leads */}
          <line x1="50" y1="50" x2="20" y2="25" stroke="#38bdf8" strokeWidth="0.8" strokeDasharray="1.5,1.5" />
          {/* Pathway to Support */}
          <line x1="50" y1="50" x2="80" y2="25" stroke="#10b981" strokeWidth="0.8" strokeDasharray="1.5,1.5" />
          {/* Pathway to Onboarding */}
          <line x1="50" y1="50" x2="20" y2="75" stroke="#a855f7" strokeWidth="0.8" strokeDasharray="1.5,1.5" />
          {/* Pathway to Comms */}
          <line x1="50" y1="50" x2="80" y2="75" stroke="#f59e0b" strokeWidth="0.8" strokeDasharray="1.5,1.5" />
        </svg>

        {/* ============================================================== */}
        {/* ROOM 1: HQ COMMANDER BUNKER (CENTER - SUPERVISOR) */}
        {/* ============================================================== */}
        <div
          className="bunker-room room-center"
          style={{ left: '50%', top: '50%' }}
          onClick={() => handleRoomClick('supervisor')}
        >
          <div className="bunker-label">
            <span className="room-tag tag-cyan">HQ COMMAND</span>
            <h4>Council Supervisor</h4>
          </div>

          {/* Commander Avatar (Beret + Headset + Tactical Console) */}
          <div className="avatar-doodle commander-avatar">
            <div className="avatar-head">
              <div className="beret-cap" />
              <div className="doodle-face">
                <span className="doodle-eye eye-left" />
                <span className="doodle-eye eye-right" />
              </div>
              <div className="tactical-headset" />
            </div>
            <div className="avatar-body vest-blue">
              <span className="star-badge">★</span>
            </div>
            {/* Animated Typing Hands */}
            <div className={`avatar-hands typing-hands ${tick % 2 === 0 ? 'hands-up' : 'hands-down'}`} />
          </div>

          {/* Holographic Radar Screen */}
          <div className="holo-console">
            <div className="radar-sweep" />
            <span className="holo-text">STRATEGY ROUTER</span>
          </div>

          {/* Live Bubble */}
          <div className="speech-bubble bubble-cyan">{bubbles.supervisor}</div>
        </div>

        {/* ============================================================== */}
        {/* ROOM 2: GROWTH ARMORY (TOP LEFT - LEADS) */}
        {/* ============================================================== */}
        <div
          className="bunker-room room-top-left"
          style={{ left: '20%', top: '25%' }}
          onClick={() => handleRoomClick('leads')}
        >
          <div className="bunker-label">
            <span className="room-tag tag-amber">GROWTH ARMORY</span>
            <h4>Lead Qualifier</h4>
          </div>

          {/* Scout Avatar (Camo Cap + Binoculars/Screen) */}
          <div className="avatar-doodle scout-avatar">
            <div className="avatar-head">
              <div className="camo-cap" />
              <div className="doodle-face">
                <span className="doodle-eye eye-left" />
                <span className="doodle-eye eye-right" />
              </div>
              <div className="tactical-goggles" />
            </div>
            <div className="avatar-body vest-amber">
              <span className="scout-badge">⚡</span>
            </div>
            <div className={`avatar-hands typing-hands ${tick % 2 === 1 ? 'hands-up' : 'hands-down'}`} />
          </div>

          {/* Ammo crates & CRM monitor */}
          <div className="armory-decor">
            <div className="crm-screen">
              <span className="crm-code">HUBSPOT: 94% INTENT</span>
            </div>
          </div>

          {/* Live Bubble */}
          <div className="speech-bubble bubble-amber">{bubbles.leads}</div>
        </div>

        {/* ============================================================== */}
        {/* ROOM 3: SUPPORT DEFENSE BUNKER (TOP RIGHT - SUPPORT) */}
        {/* ============================================================== */}
        <div
          className="bunker-room room-top-right"
          style={{ left: '80%', top: '25%' }}
          onClick={() => handleRoomClick('support')}
        >
          <div className="bunker-label">
            <span className="room-tag tag-emerald">DEFENSE BUNKER</span>
            <h4>Support Sentry</h4>
          </div>

          {/* Sentry Avatar (Helmet + Heavy Riot Shield) */}
          <div className="avatar-doodle sentry-avatar">
            <div className="avatar-head">
              <div className="combat-helmet" />
              <div className="doodle-face">
                <span className="doodle-eye eye-left" />
                <span className="doodle-eye eye-right" />
              </div>
            </div>
            <div className="avatar-body vest-emerald">
              <span className="shield-symbol">🛡️</span>
            </div>
            <div className={`avatar-hands typing-hands ${tick % 2 === 0 ? 'hands-up' : 'hands-down'}`} />
          </div>

          {/* Glowing Forcefield Shield */}
          <div className="energy-shield-wrap">
            <div className="shield-glow-pulse" />
            <span className="shield-text">SAFETY GUARDRAILS ON</span>
          </div>

          {/* Live Bubble */}
          <div className="speech-bubble bubble-emerald">{bubbles.support}</div>
        </div>

        {/* ============================================================== */}
        {/* ROOM 4: ENGINEERING LAUNCHPAD (BOTTOM LEFT - ONBOARDING) */}
        {/* ============================================================== */}
        <div
          className="bunker-room room-bottom-left"
          style={{ left: '20%', top: '75%' }}
          onClick={() => handleRoomClick('onboarding')}
        >
          <div className="bunker-label">
            <span className="room-tag tag-purple">LAUNCHPAD BAY</span>
            <h4>Project Engineer</h4>
          </div>

          {/* Engineer Avatar (Welding Mask + Wrench) */}
          <div className="avatar-doodle engineer-avatar">
            <div className="avatar-head">
              <div className="engineer-cap" />
              <div className="doodle-face">
                <span className="doodle-eye eye-left" />
                <span className="doodle-eye eye-right" />
              </div>
            </div>
            <div className="avatar-body vest-purple">
              <span className="wrench-symbol">🔧</span>
            </div>
            <div className={`avatar-hands typing-hands ${tick % 2 === 1 ? 'hands-up' : 'hands-down'}`} />
          </div>

          {/* Project Blueprint Holo Table */}
          <div className="blueprint-holo">
            <div className="blueprint-lines" />
            <span className="blueprint-text">ASANA DEPLOY: ACTIVE</span>
          </div>

          {/* Live Bubble */}
          <div className="speech-bubble bubble-purple">{bubbles.onboarding}</div>
        </div>

        {/* ============================================================== */}
        {/* ROOM 5: RADIO TOWER COMMS (BOTTOM RIGHT - VOICE TELEPHONY) */}
        {/* ============================================================== */}
        <div
          className="bunker-room room-bottom-right"
          style={{ left: '80%', top: '75%' }}
          onClick={() => {
            const voiceStation = stations.find((s) => s.key === 'supervisor');
            if (voiceStation) setSelectedStation(voiceStation);
          }}
        >
          <div className="bunker-label">
            <span className="room-tag tag-amber">RADIO TOWER</span>
            <h4>Voice Telephony AI</h4>
          </div>

          {/* Comms Radio Avatar (Double Headset + Mic) */}
          <div className="avatar-doodle comms-avatar">
            <div className="avatar-head">
              <div className="radio-antenna" />
              <div className="doodle-face">
                <span className="doodle-eye eye-left" />
                <span className="doodle-eye eye-right" />
              </div>
              <div className="radio-mic-arm" />
            </div>
            <div className="avatar-body vest-amber">
              <span className="radio-symbol">📻</span>
            </div>
            <div className={`avatar-hands typing-hands ${tick % 2 === 0 ? 'hands-up' : 'hands-down'}`} />
          </div>

          {/* Oscillating Audio Waveform */}
          <div className="waveform-box">
            <div className="audio-bar b1" />
            <div className="audio-bar b2" />
            <div className="audio-bar b3" />
            <div className="audio-bar b4" />
            <div className="audio-bar b5" />
            <span className="wave-label">TWILIO 120MS</span>
          </div>

          {/* Live Bubble */}
          <div className="speech-bubble bubble-amber">{bubbles.comms}</div>
        </div>

        {/* ============================================================== */}
        {/* WALKING / FLYING MINI MILITIA COURIER SOLDIER */}
        {/* ============================================================== */}
        <div
          className={`soldier-sprite ${soldier.isMoving ? 'soldier-walking' : 'soldier-idle'} ${
            soldier.direction === 'left' ? 'facing-left' : 'facing-right'
          }`}
          style={{
            left: `${soldier.x}%`,
            top: `${soldier.y}%`,
          }}
        >
          {/* Jetpack Particle Thrust Trails */}
          {soldier.isMoving && (
            <div className="jetpack-thrust">
              <span className="thrust-flame flame-1" />
              <span className="thrust-flame flame-2" />
            </div>
          )}

          {/* Doodle Head with Pilot Goggles */}
          <div className="soldier-head">
            <div className="pilot-goggles" />
            <div className="doodle-face">
              <span className="doodle-eye eye-left" />
              <span className="doodle-eye eye-right" />
            </div>
          </div>

          {/* Body & Jetpack */}
          <div className="soldier-body">
            <div className="jetpack-pack" />
          </div>

          {/* Legs Walking Animation */}
          <div className="soldier-boots">
            <span className={`boot boot-left ${soldier.isMoving ? 'boot-step' : ''}`} />
            <span className={`boot boot-right ${soldier.isMoving ? 'boot-step-alt' : ''}`} />
          </div>

          {/* Glowing Task Envelope Dossier */}
          {soldier.carryingEnvelope && (
            <div className="courier-dossier">
              <span className="envelope-glow">✉ TOP SECRET</span>
            </div>
          )}

          {/* Current Mission Label */}
          {soldier.taskNote && (
            <div className="soldier-status-pill">
              <span className="dot-pulse" />
              <span>{soldier.taskNote}</span>
            </div>
          )}
        </div>
      </div>

      {/* Live Battlefield Telemetry Ticker */}
      <div className="battlefield-log-ticker">
        <div className="ticker-label">
          <Terminal size={14} />
          <span>TACTICAL COMMS LOG:</span>
        </div>
        <div className="ticker-entries">
          {logs.map((log, idx) => (
            <span key={idx} className="log-item">
              {idx === 0 ? '▶ ' : '· '}
              {log}
            </span>
          ))}
        </div>
      </div>

      {/* Slide-over Inspection Drawer for Selected Room */}
      {selectedStation && (
        <StationDrawer
          station={selectedStation}
          onClose={() => setSelectedStation(null)}
          onTriggerMission={(key) => deploySoldier(key)}
        />
      )}
    </div>
  );
}
