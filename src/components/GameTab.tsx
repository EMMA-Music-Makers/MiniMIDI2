import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Instrument } from '../types';
import '../styles/GameTab.css';

interface Note {
  device: 'A' | 'B' | 'C';
  button: 1 | 2 | 3 | 4;
  duration: number;
  startTime: number;
}

interface GameState {
  score: { [key: number]: number };
  lives: { [key: number]: number };
  combo: { [key: number]: number };
}

interface GameTabProps {
  instruments: Record<number, Instrument>;
  connected: boolean;
  recentActivity: Record<number, { element: number; value: number; timestamp: number }>;
  onUpdateInstruments?: (instruments: Record<number, Instrument>) => void;
}

const BUTTON_COLORS: Record<number, string> = {
  1: '#FF5252',
  2: '#2196F3',
  3: '#4CAF50',
  4: '#FFC107',
};

const DEVICE_MAP: Record<string, number> = {
  'A': 1,
  'B': 2,
  'C': 3,
};

const REVERSE_DEVICE_MAP: Record<number, string> = {
  1: 'A',
  2: 'B',
  3: 'C',
};

export const GameTab: React.FC<GameTabProps> = ({ instruments, connected, recentActivity, onUpdateInstruments }) => {
  const [gameActive, setGameActive] = useState(false);
  const [bpm, setBpm] = useState(120);
  const [melody, setMelody] = useState<Note[]>([]);
  const [selectedSong, setSelectedSong] = useState('el-noi-de-la-mare');
  const [loadedFileName, setLoadedFileName] = useState<string | null>(null); // Nombre del archivo cargado
  const [configToLoad, setConfigToLoad] = useState<string | null>(null); // Track which config to load
  const [gameState, setGameState] = useState<GameState>({
    score: { 1: 0, 2: 0, 3: 0 },
    lives: { 1: 3, 2: 3, 3: 3 },
    combo: { 1: 0, 2: 0, 3: 0 },
  });
  const [correctHits, setCorrectHits] = useState({ 1: 0, 2: 0, 3: 0 }); // Contador de aciertos
  const [currentTime, setCurrentTime] = useState(0);
  const [fallingBalls, setFallingBalls] = useState<
    Array<{ id: string; note: Note; y: number; hit: boolean; missed: boolean; exploding?: boolean; explosionTime?: number; dissolving?: boolean; dissolvingTime?: number }>
  >([]);
  const [ballSpeedMultiplier, setBallSpeedMultiplier] = useState(1); // 1 = 100% (which is already 2x slower than original)
  
  // Track processed activity timestamps to avoid duplicates
  const processedActivityTimestamps = useRef<Record<number, number>>({ 1: 0, 2: 0, 3: 0 });
  // Keep track of correctHits in a ref to avoid closure issues
  const correctHitsRef = useRef({ 1: 0, 2: 0, 3: 0 });
  // Track which ball IDs have been counted to avoid double counting
  const countedBallIds = useRef<Set<string>>(new Set());
  // Keep melody ref to avoid stale closure in interval
  const melodyRef = useRef<Note[]>([]);
  // Track the last note index that was created
  const lastCreatedNoteIndex = useRef(-1);
  // Buffer state changes to avoid re-renders during the game loop
  const stateUpdatesRef = useRef<{ lives?: Record<number, number>; combo?: Record<number, number>; score?: Record<number, number>; correctHits?: Record<number, number> }>({});
  // Keep ref of current gameState to avoid stale closures
  const gameStateRef = useRef(gameState);
  // Keep BPM in a ref to avoid re-running the effect when BPM changes
  const bpmRef = useRef(bpm);
  // Track hits from handleActivityChange to apply in game loop
  const pendingHitsRef = useRef<Array<{ ballId: string; deviceId: number }>>([]);
  
  // Update gameStateRef whenever gameState changes
  useEffect(() => {
    gameStateRef.current = gameState;
  }, [gameState]);
  
  // Update bpmRef whenever BPM changes (don't trigger effect re-run)
  useEffect(() => {
    bpmRef.current = bpm;
  }, [bpm]);
  
  // DEMO MODE - for testing
  const DEMO_MODE = new URLSearchParams(window.location.search).get('demo') === '1';

  // List of available songs
  const AVAILABLE_SONGS = [
    { id: 'el-noi-de-la-mare', name: 'El Noi de la Mare' },
  ];

  // Reproducir sonido de éxito
  const playSuccessSound = useCallback(() => {
    try {
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      const now = audioContext.currentTime;
      
      // Crear sonido tipo stick/baqueta con ruido blanco
      const bufferSize = audioContext.sampleRate * 0.15; // 150ms de audio
      const audioBuffer = audioContext.createBuffer(1, bufferSize, audioContext.sampleRate);
      const data = audioBuffer.getChannelData(0);
      
      // Generar ruido blanco
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      
      // Crear source de ruido blanco
      const bufferSource = audioContext.createBufferSource();
      bufferSource.buffer = audioBuffer;
      
      // Crear gain para envolvente rápido (ataque percusivo)
      const gain = audioContext.createGain();
      bufferSource.connect(gain);
      gain.connect(audioContext.destination);
      
      // Envolvente de baqueta: ataque muy rápido, decay rápido
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(0.4, now + 0.02); // Ataque muy rápido (20ms)
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.15); // Decay rápido
      
      bufferSource.start(now);
      bufferSource.stop(now + 0.15);
    } catch (error) {
      console.warn('Error playing success sound:', error);
    }
  }, []);

  // Calcular velocitat de les boles
  const calculateBallSpeed = () => {
    // Distancia fija entre boles consecutives: 48px cada 0.5 segundos
    // velocidad base = 48px / 0.5s = 96 px/s = 0.096 px/ms
    const ballDiameter = 48; // px
    const minBallSpacing = 0.5; // segundos (FIJO)
    const baseSpeed = ballDiameter / (minBallSpacing * 1000); // px/ms
    
    // Multiplicar velocidad (bolas caen más rápido)
    return baseSpeed * ballSpeedMultiplier;
  };

  // Calcular el total de notas por dispositivo
  const getTotalNotesPerDevice = (): Record<number, number> => {
    const totalNotes = { 1: 0, 2: 0, 3: 0 };
    melody.forEach(note => {
      const deviceId = DEVICE_MAP[note.device];
      totalNotes[deviceId]++;
    });
    return totalNotes;
  };

  // Calcular efectividad (porcentaje)
  const getEffectiveness = (): Record<number, number> => {
    const totalNotes = getTotalNotesPerDevice();
    const effectiveness = { 1: 0, 2: 0, 3: 0 };
    
    for (let i = 1; i <= 3; i++) {
      if (totalNotes[i] > 0) {
        effectiveness[i] = Math.round((correctHitsRef.current[i] / totalNotes[i]) * 100);
        // console.log(`Device ${i}: correctHits=${correctHitsRef.current[i]}, totalNotes=${totalNotes[i]}, effectiveness=${effectiveness[i]}%`);
      }
    }
    
    return effectiveness;
  };

  // Cargar canció quan se selecciona
  useEffect(() => {
    if (!gameActive) {
      loadMelody(selectedSong);
    }
  }, [selectedSong]);

  // Keep melody ref in sync with melody state
  useEffect(() => {
    melodyRef.current = melody;
  }, [melody]);

  // Parse melody from text (shared by both loadMelody and loadMelodyFromFile)
  const parseMelodyFromText = (text: string): { notes: Note[], bpm: number } => {
    const lines = text.split('\n').filter(line => line.trim());
    const noteList: Note[] = [];
    let currentTime = 0;
    let fileBpm = 96;

    for (const line of lines) {
      const trimmed = line.trim();
      
      // Parse capçalera: BPM=96 CONF=noi
      if (trimmed.includes('BPM=')) {
        const bpmMatch = trimmed.match(/BPM=(\d+)/);
        if (bpmMatch) {
          fileBpm = parseInt(bpmMatch[1]);
        }
        const confMatch = trimmed.match(/CONF=(\w+)/);
        if (confMatch) {
          loadConfiguration(confMatch[1]);
        }
      } else if (trimmed.length > 0 && !trimmed.includes('=')) {
        // Parse notes: A:3,1.5; A:4,0.5; B:3,1; ...
        const noteMatches = trimmed.matchAll(/([ABC]):(\d),([0-9.]+);?/g);
        
        for (const match of noteMatches) {
          const device = match[1] as 'A' | 'B' | 'C';
          const button = parseInt(match[2]) as 1 | 2 | 3 | 4;
          const duration = parseFloat(match[3]);

          noteList.push({
            device,
            button,
            duration,
            startTime: currentTime,
          });

          // Incrementar temps segons la durada (en pulsacions)
          currentTime += duration;
        }
      }
    }

    return { notes: noteList, bpm: fileBpm };
  };

  const loadMelody = async (songId: string = selectedSong) => {
    try {
      // Carregar la partitura
      const response = await fetch(`/assets/scores/${songId}.txt?t=${Date.now()}`);
      if (!response.ok) {
        // Si no existeix el fitxer, netejar partitura anterior i crear una de prova
        console.log('Fitxer de partitura no trobat, usant partitura de prova');
        setMelody([]); // Netejar partitura anterior
        createDefaultMelody();
        return;
      }

      const text = await response.text();
      const { notes: noteList, bpm: fileBpm } = parseMelodyFromText(text);

      setMelody(noteList);
      setBpm(fileBpm);
      console.log(`Partitura carregada: ${noteList.length} notes, BPM: ${fileBpm}`);
    } catch (error) {
      console.error('Error carregant partitura:', error);
      setMelody([]); // Netejar partitura anterior en cas d'error
      createDefaultMelody();
    }
  };

  const createDefaultMelody = (): Note[] => {
    // Crear una partitura de prova
    const defaultMelody: Note[] = [
      { device: 'A', button: 1, duration: 1, startTime: 0 },
      { device: 'B', button: 2, duration: 1, startTime: 1 },
      { device: 'C', button: 3, duration: 1, startTime: 2 },
      { device: 'A', button: 4, duration: 1, startTime: 3 },
      { device: 'B', button: 1, duration: 2, startTime: 4 },
      { device: 'C', button: 2, duration: 1, startTime: 6 },
      { device: 'A', button: 3, duration: 1, startTime: 7 },
      { device: 'B', button: 4, duration: 1, startTime: 8 },
    ];
    setMelody(defaultMelody);
    setBpm(120);
    return defaultMelody;
  };

  const loadConfiguration = (configName: string) => {
    // Store the config name to be loaded after melody parsing
    // This ensures the configuration is applied after the melody file is processed
    setConfigToLoad(configName);
    console.log(`Configuració "${configName}" marcada per a carregar`);
  };

  // Load configuration from localStorage when configToLoad changes
  useEffect(() => {
    if (!configToLoad || !onUpdateInstruments) return;

    const key = `notes_config_${configToLoad}`;
    const data = localStorage.getItem(key);
    
    if (data) {
      try {
        const config = JSON.parse(data);
        console.log(`✅ Configuració carregada: ${configToLoad}`, config);
        
        // Apply configuration to instruments by updating their sets
        const updatedInstruments: Record<number, Instrument> = { ...instruments };
        for (const [instId, instData] of Object.entries(config.instruments)) {
          const id = parseInt(instId);
          if (updatedInstruments[id] && instData.sets) {
            updatedInstruments[id] = {
              ...updatedInstruments[id],
              sets: instData.sets
            };
            console.log(`Instrument ${id} actualitzat amb la configuració`);
          }
        }
        
        // Update instruments in parent component
        onUpdateInstruments(updatedInstruments);
        
        setConfigToLoad(null); // Clear the config to load
      } catch (error) {
        console.error(`Error carregant configuració "${configToLoad}":`, error);
        setConfigToLoad(null);
      }
    } else {
      console.warn(`Configuració "${configToLoad}" no trobada a localStorage`);
      setConfigToLoad(null);
    }
  }, [configToLoad, instruments, onUpdateInstruments]);

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      const text = await file.text();
      const { notes: noteList, bpm: fileBpm } = parseMelodyFromText(text);

      // Update ref first (synchronously)
      melodyRef.current = noteList;

      setMelody(noteList);
      setBpm(fileBpm);
      setLoadedFileName(file.name.replace('.txt', ''));
      console.log(`Partitura carregada desde archivo: ${file.name}`);
      console.log(`Total de notas cargadas: ${noteList.length}`);
      console.log(`Notas: `, noteList);
      console.log(`Última nota startTime: ${noteList.length > 0 ? noteList[noteList.length - 1].startTime : 'N/A'}`);
      console.log(`BPM: ${fileBpm}`);
    } catch (error) {
      console.error('Error carregant fitxer:', error);
      alert('❌ Error carregant el fitxer');
    }

    // Netejar el input perquè puguem seleccionar el mateix fitxer altre vegada
    event.target.value = '';
  };

  const startGame = async () => {
    console.log('startGame called');
    if (!connected && !DEMO_MODE) {
      alert('⚠️ Connecta el receptor primer');
      return;
    }

    console.log('startGame proceeding - connected:', connected, 'DEMO_MODE:', DEMO_MODE);
    // Use melodyRef first (synced by handleFileUpload), then fall back to melody state
    let notesToUse = melodyRef.current.length > 0 ? melodyRef.current : melody;
    
    if (notesToUse.length === 0) {
      try {
        const response = await fetch(`/assets/scores/${selectedSong}.txt?t=${Date.now()}`);
        if (response.ok) {
          const text = await response.text();
          const { notes, bpm } = parseMelodyFromText(text);
          notesToUse = notes;
          setBpm(bpm);
          setMelody(notes);
        } else {
          notesToUse = createDefaultMelody();
        }
      } catch (error) {
        console.error('Error loading melody:', error);
        notesToUse = createDefaultMelody();
      }
    }

    // Reset refs at game start
    processedActivityTimestamps.current = { 1: 0, 2: 0, 3: 0 };
    correctHitsRef.current = { 1: 0, 2: 0, 3: 0 };
    countedBallIds.current.clear();
    lastCreatedNoteIndex.current = -1;
    // Sync melody ref with what we're about to use
    melodyRef.current = notesToUse;

    console.log('About to set gameActive to true with', notesToUse.length, 'notes');
    setGameActive(true);
    console.log('setGameActive(true) called');
    setCurrentTime(0);
    setCorrectHits({ 1: 0, 2: 0, 3: 0 });
    setGameState({
      score: { 1: 0, 2: 0, 3: 0 },
      lives: { 1: 3, 2: 3, 3: 3 },
      combo: { 1: 0, 2: 0, 3: 0 },
    });
    console.log('startGame finished');
  };

  const stopGame = () => {
    setGameActive(false);
    setCurrentTime(0);
    setFallingBalls([]);
  };

  const simulateButtonPress = (deviceId: number, button: number) => {
    // Simulate pressing a button by directly triggering hit detection logic
    setFallingBalls(prevBalls => {
      let hitFound = false;
      let hitBallId = '';
      
      const newBalls = prevBalls.map(ball => {
        if (
          !hitFound &&
          ball.note.device === REVERSE_DEVICE_MAP[deviceId] &&
          ball.note.button === button &&
          !ball.hit &&
          ball.y >= 280 && ball.y <= 420 // Play zone
        ) {
          hitFound = true;
          hitBallId = ball.id;
          console.log(`🎯 Demo Hit! Device ${deviceId}, Button ${button}, Ball ${ball.id} at y=${ball.y}`);
          return { ...ball, hit: true, exploding: true, explosionTime: 0 };
        }
        return ball;
      });
      
      if (hitFound && !countedBallIds.current.has(hitBallId)) {
        countedBallIds.current.add(hitBallId);
        correctHitsRef.current[deviceId]++;
        setCorrectHits({ ...correctHitsRef.current });
        
        if (!stateUpdatesRef.current.combo) {
          stateUpdatesRef.current.combo = { ...gameStateRef.current.combo };
        }
        stateUpdatesRef.current.combo[deviceId] = stateUpdatesRef.current.combo[deviceId] + 1;
        
        console.log(`✨ Combo for device ${deviceId}: ${stateUpdatesRef.current.combo[deviceId]}`);
      }
      
      return newBalls;
    });
  };

  // Actualitzar posicions de les boles - Use requestAnimationFrame instead of setInterval
  useEffect(() => {
    if (!gameActive || melodyRef.current.length === 0) {
      console.log('Game loop early return - gameActive:', gameActive, 'melodyLength:', melodyRef.current.length);
      return;
    }

    console.log('=== GAME LOOP STARTING with RAF ===');
    console.log('Starting game loop with', melodyRef.current.length, 'notes');
    console.log('BPM parameter:', bpmRef.current);
    if (bpmRef.current <= 0) {
      console.error('❌ INVALID BPM:', bpmRef.current);
      return;
    }
    
    // Track game state in refs instead of calling setState
    let gameTimeRef = { current: 0 };
    let ballsRef = { current: [] as typeof fallingBalls };
    let frameCount = 0;
    let gameEnded = false;
    
    const animate = () => {
      if (gameEnded) return;
      
      frameCount++;
      const beatDuration = (60 / bpmRef.current) * 1000;
      gameTimeRef.current += 16; // gameTime incrementa normal
      const newTime = gameTimeRef.current;

      // Crear noves boles que surten
      let newBalls = [...ballsRef.current];
      const startIndex = lastCreatedNoteIndex.current + 1;
      
      if (frameCount <= 5 || frameCount % 20 === 0) {
        console.log(`🎮 Frame ${frameCount}, gameTime: ${newTime}ms, lastCreatedIndex: ${lastCreatedNoteIndex.current}/${melodyRef.current.length}`);
      }

      // Afegir noves boles que surten
      let createdThisFrame = 0;
      for (let i = startIndex; i < melodyRef.current.length; i++) {
        const note = melodyRef.current[i];
        const beatTime = (note.startTime * beatDuration) / ballSpeedMultiplier; // Adjust timing for speed multiplier
        
        if (newTime >= beatTime - 100) {
          newBalls.push({
            id: `${i}`,
            note,
            y: -createdThisFrame * 15, // Stagger multiple balls created in same frame
            hit: false,
            missed: false,
          });
          createdThisFrame++;
          lastCreatedNoteIndex.current = i;
          console.log(`🎵 Ball ${i} created`);
        } else {
          if (frameCount <= 5 || frameCount % 20 === 0) {
            console.log(`⏸️  Next ball (${i}) not ready. Need ${beatTime - 100}ms`);
          }
          break;
        }
      }

      // Actualitzar posicions - bolas exploding NO se mueven
      const ballSpeed = calculateBallSpeed();
      newBalls = newBalls.map(ball => ({
        ...ball,
        y: ball.exploding ? ball.y : (ball.dissolving ? ball.y + ballSpeed * 16 : Math.min(700, ball.y + ballSpeed * 16)),
      }));

      // Detectar boles que creuen la límit inferior
      newBalls = newBalls.map(ball => {
        if (ball.y > 420 && !ball.hit && !ball.missed && !ball.exploding && !ball.dissolving) {
          const deviceId = DEVICE_MAP[ball.note.device];
          if (!stateUpdatesRef.current.lives) {
            stateUpdatesRef.current.lives = { ...gameStateRef.current.lives };
          }
          if (!stateUpdatesRef.current.combo) {
            stateUpdatesRef.current.combo = { ...gameStateRef.current.combo };
          }
          stateUpdatesRef.current.lives![deviceId] = Math.max(0, stateUpdatesRef.current.lives![deviceId] - 1);
          stateUpdatesRef.current.combo![deviceId] = 0;
          
          return { ...ball, missed: true, dissolving: true, dissolvingTime: 0 };
        }
        return ball;
      });

      // Apply pending hits from handleActivityChange
      if (pendingHitsRef.current.length > 0) {
        const hitList = pendingHitsRef.current;
        pendingHitsRef.current = []; // Clear pending hits
        
        newBalls = newBalls.map(ball => {
          const hit = hitList.find(h => h.ballId === ball.id && !countedBallIds.current.has(ball.id));
          if (hit) {
            countedBallIds.current.add(ball.id);
            correctHitsRef.current[hit.deviceId]++;
            setCorrectHits({ ...correctHitsRef.current });
            
            if (!stateUpdatesRef.current.combo) {
              stateUpdatesRef.current.combo = { ...gameStateRef.current.combo };
            }
            stateUpdatesRef.current.combo[hit.deviceId] = stateUpdatesRef.current.combo[hit.deviceId] + 1;
            
            console.log(`✅ HIT APPLIED: Ball ${ball.id}, Device ${hit.deviceId}`);
            return { ...ball, hit: true, exploding: true, explosionTime: 0 };
          }
          return ball;
        });
      }

      // Update animations
      newBalls = newBalls.map(ball => {
        if (ball.exploding && ball.explosionTime !== undefined) {
          const newExplosionTime = ball.explosionTime + 16;
          if (newExplosionTime > 100) {
            console.log(`💥 Ball ${ball.id} explosion finished, removing immediately`);
            return null;
          }
          return { ...ball, explosionTime: newExplosionTime };
        }
        return ball;
      }).filter((ball): ball is typeof newBalls[0] => ball !== null);

      newBalls = newBalls.map(ball => {
        if (ball.dissolving && ball.dissolvingTime !== undefined) {
          const newDissolvingTime = ball.dissolvingTime + 16;
          if (newDissolvingTime > 500) {
            console.log(`👻 Ball ${ball.id} dissolving finished, removing`);
            return null;
          }
          return { ...ball, dissolvingTime: newDissolvingTime };
        }
        return ball;
      }).filter((ball): ball is typeof newBalls[0] => ball !== null);

      // Remove off-screen balls
      newBalls = newBalls.filter(ball => !ball.dissolving || ball.y <= 800);
      ballsRef.current = newBalls;

      // Check if game ended
      const ballFallTime = 16 * beatDuration;
      const dissolvingTime = 500;
      const totalTime = melodyRef.current.length > 0 ? melodyRef.current[melodyRef.current.length - 1].startTime * beatDuration + ballFallTime + dissolvingTime : 0;
      
      if (newTime > totalTime) {
        console.log(`🏁 Game ended!`);
        gameEnded = true;
        setGameActive(false);
        setFallingBalls([]);
        setCurrentTime(0);
        return;
      }
      
      // Schedule next frame
      requestAnimationFrame(animate);
    };
    
    // Update state periodically instead of every frame
    const stateUpdateInterval = setInterval(() => {
      setCurrentTime(gameTimeRef.current);
      // Keep state in sync for hit detection to work properly
      // First, check if there are any changes from hit detection that need to be merged
      setFallingBalls(prevBalls => {
        // Merge hit detection changes with game loop updates
        const mergedBalls = prevBalls.map((prevBall, idx) => {
          const ballsRefBall = ballsRef.current.find(b => b.id === prevBall.id);
          if (ballsRefBall) {
            // Preserve hit/exploding state from prevBalls (from handleActivityChange)
            // but update position from ballsRef (from animate)
            return {
              ...ballsRefBall,
              hit: prevBall.hit || ballsRefBall.hit,
              exploding: prevBall.exploding || ballsRefBall.exploding,
              explosionTime: prevBall.exploding ? prevBall.explosionTime : ballsRefBall.explosionTime,
              missed: prevBall.missed || ballsRefBall.missed,
              dissolving: prevBall.dissolving || ballsRefBall.dissolving,
              dissolvingTime: prevBall.dissolving ? prevBall.dissolvingTime : ballsRefBall.dissolvingTime,
            };
          }
          // If ball is in prevBalls but not in ballsRefBall, it's been removed (explosion/dissolving finished)
          return null;
        }).filter((ball): ball is NonNullable<typeof ball> => ball !== null);
        
        // Add any new balls from ballsRef that aren't in merged
        const newBalls = ballsRef.current.filter(b => !mergedBalls.find(m => m.id === b.id));
        return [...mergedBalls, ...newBalls];
      });
    }, 16); // Update state every frame to sync with RAF for hit detection
    
    // Start animation
    requestAnimationFrame(animate);
    
    return () => {
      console.log(`⛔ Cleaning up after ${frameCount} frames`);
      gameEnded = true;
      clearInterval(stateUpdateInterval);
    };
  }, [gameActive]);

  // Flush buffered state changes
  useEffect(() => {
    if (!gameActive || Object.keys(stateUpdatesRef.current).length === 0) return;

    const timer = setInterval(() => {
      if (Object.keys(stateUpdatesRef.current).length > 0) {
        setGameState(prev => {
          const updates = { ...prev };
          if (stateUpdatesRef.current.lives) {
            updates.lives = stateUpdatesRef.current.lives;
          }
          if (stateUpdatesRef.current.combo) {
            updates.combo = stateUpdatesRef.current.combo;
          }
          if (stateUpdatesRef.current.score) {
            updates.score = stateUpdatesRef.current.score;
          }
          if (stateUpdatesRef.current.correctHits) {
            updates.correctHits = stateUpdatesRef.current.correctHits;
          }
          return updates;
        });
        stateUpdatesRef.current = {};
      }
    }, 50); // Flush every 50ms to avoid excessive state updates

    return () => clearInterval(timer);
  }, [gameActive]);

  // Detectar botons premuts i gestionar puntuació
  const handleActivityChange = useCallback(() => {
    if (!gameActive || !recentActivity) return;

    for (const [deviceStr, activity] of Object.entries(recentActivity)) {
      const deviceId = parseInt(deviceStr);
      const element = activity.element;
      const value = activity.value;
      const timestamp = activity.timestamp;

      // Skip if this activity has already been processed
      if (processedActivityTimestamps.current[deviceId] === timestamp) {
        continue;
      }

      // Mark this activity as processed
      processedActivityTimestamps.current[deviceId] = timestamp;

      if (value === 1) {
        // Botó premut - buscar la bola coincident directament a l'estat
        setFallingBalls(prevBalls => {
          let hitFound = false;
          let hitBallId = '';
          
          const newBalls = prevBalls.map(ball => {
            if (
              !hitFound &&
              ball.note.device === REVERSE_DEVICE_MAP[deviceId] &&
              ball.note.button === element &&
              !ball.hit &&
              ball.y >= 280 && ball.y <= 420 // Franja on es poden tocar les notes (280-420)
            ) {
              hitFound = true;
              hitBallId = ball.id;
              console.log(`🎯 HIT DETECTED: Device ${deviceId}, Button ${element}, Ball ${ball.id} at y=${ball.y}`);
              return { ...ball, hit: true, exploding: true, explosionTime: 0 };
            }
            return ball;
          });
          
          if (hitFound && !countedBallIds.current.has(hitBallId)) {
            countedBallIds.current.add(hitBallId);
            correctHitsRef.current[deviceId]++;
            setCorrectHits({ ...correctHitsRef.current });
            
            if (!stateUpdatesRef.current.combo) {
              stateUpdatesRef.current.combo = { ...gameStateRef.current.combo };
            }
            stateUpdatesRef.current.combo[deviceId] = stateUpdatesRef.current.combo[deviceId] + 1;
            
            console.log(`✨ Combo for device ${deviceId}: ${stateUpdatesRef.current.combo[deviceId]}`);
          }
          
          return newBalls;
        });
      }
    }
  }, [gameActive, recentActivity]);

  useEffect(() => {
    handleActivityChange();
  }, [handleActivityChange]);

  // Detectar cuando no hay más bolas y detener el juego
  useEffect(() => {
    if (!gameActive || fallingBalls.length > 0 || melody.length === 0) return;
    
    // Only stop when ALL notes have been created AND all balls are gone
    // The game loop will set gameActive=false when the last ball is gone (from the animate function)
    // So we don't need to do it here - this effect is too aggressive
  }, [fallingBalls, gameActive, melody, currentTime]);

  if (!gameActive) {
    return (
      <div className="game-tab">
        <h1>🎮 {loadedFileName ? loadedFileName.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase()) : 'El Noi de la Mare'}</h1>

        <div className="game-container">
          {/* Scoreboard */}
          <div className="scoreboard">
            {[1, 2, 3].map(deviceId => (
              <div key={deviceId} className="score-panel" style={{ borderColor: instruments[deviceId]?.color }}>
                <h3>MiniMIDI{deviceId}</h3>
                <div className="score-info">
                  <span>Efectivitat: {getEffectiveness()[deviceId]}%</span>
                </div>
              </div>
            ))}
          </div>

          {/* Game Area */}
          <div className="game-area">
            {/* Three columns for the three devices */}
            {[1, 2, 3].map(deviceId => (
              <div
                key={deviceId}
                className="device-column"
                style={{ borderLeftColor: instruments[deviceId]?.color }}
              >
                {/* Target line */}
                <div className="target-line"></div>

                {/* Play zone (franja entre línea de interpretación y explosión) */}
                <div className="play-zone"></div>

                {/* Falling balls - empty during setup */}
                <svg width="100" height="700" className="falling-balls-container">
                </svg>
              </div>
            ))}
          </div>

          {/* Game Controls */}
          <div className="game-controls">
            <div className="song-selector">
              <label>Fitxer de melodia:</label>
              <input
                type="file"
                accept=".txt"
                onChange={handleFileUpload}
                disabled={gameActive}
                style={{ cursor: gameActive ? 'not-allowed' : 'pointer' }}
              />
              {loadedFileName && <span style={{ marginLeft: '10px', fontSize: '0.9em', color: '#666' }}>📄 {loadedFileName}</span>}
            </div>

            <div className="speed-selector">
              <label>Velocitat:</label>
              <div style={{ display: 'flex', gap: '8px' }}>
                {[
                  { label: 'Meitat', value: 0.5 },
                  { label: 'Normal', value: 1 },
                  { label: 'Ràpid', value: 2 },
                  { label: 'Molt ràpid', value: 3 }
                ].map(speed => (
                  <button
                    key={speed.value}
                    onClick={() => setBallSpeedMultiplier(speed.value)}
                    disabled={gameActive}
                    style={{
                      padding: '8px 12px',
                      backgroundColor: ballSpeedMultiplier === speed.value ? '#4CAF50' : '#555',
                      color: 'white',
                      border: 'none',
                      borderRadius: '4px',
                      cursor: gameActive ? 'not-allowed' : 'pointer',
                      fontWeight: ballSpeedMultiplier === speed.value ? 'bold' : 'normal'
                    }}
                  >
                    {speed.label}
                  </button>
                ))}
              </div>
            </div>

            <button
              className={`btn btn-start ${!connected && !DEMO_MODE ? 'disabled' : ''}`}
              onClick={startGame}
              disabled={!connected && !DEMO_MODE}
            >
              {connected || DEMO_MODE ? '▶️ Comença el joc' : '❌ Connecta el receptor primer'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="game-tab">
      <h1>🎮 {loadedFileName ? loadedFileName.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase()) : 'El Noi de la Mare'}</h1>

      <div className="game-container">
        {/* Scoreboard */}
        <div className="scoreboard">
          {[1, 2, 3].map(deviceId => (
            <div key={deviceId} className="score-panel" style={{ borderColor: instruments[deviceId]?.color }}>
              <h3>MiniMIDI{deviceId}</h3>
              <div className="score-info">
                <span>Efectivitat: {getEffectiveness()[deviceId]}%</span>
              </div>
            </div>
          ))}
        </div>

        {/* Game Area */}
        <div className="game-area">
          {/* Three columns for the three devices */}
          {[1, 2, 3].map(deviceId => (
            <div
              key={deviceId}
              className="device-column"
              style={{ borderLeftColor: instruments[deviceId]?.color }}
            >
              {/* Target line */}
              <div className="target-line"></div>

              {/* Play zone (franja entre línea de interpretación y explosión) */}
              <div className="play-zone"></div>

              {/* Falling balls */}
              <svg width="100" height="700" className="falling-balls-container">
                {fallingBalls
                  .filter(ball => DEVICE_MAP[ball.note.device] === deviceId)
                  .map(ball => {
                    // Si la bola está explodiendo pero ya pasó la animación, no renderizar
                    if (ball.exploding && ball.explosionTime !== undefined && ball.explosionTime / 100 >= 1) {
                      return null;
                    }

                    if (ball.exploding && ball.explosionTime !== undefined) {
                      // Efecto de explosión - bola se rompe y desaparece
                      const explosionProgress = Math.min(1, ball.explosionTime / 100); // 0 a 1
                      const explosionRadius = 24 + explosionProgress * 50; // De 24 a 74
                      const explosionOpacity = Math.max(0, 1 - explosionProgress * 1.5); // Desaparece más rápido
                      
                      return (
                        <g key={ball.id}>
                          {/* Círculo en expansión que se desvanece */}
                          <circle
                            cx="50"
                            cy={ball.y}
                            r={explosionRadius}
                            fill="none"
                            stroke={BUTTON_COLORS[ball.note.button]}
                            strokeWidth="2"
                            opacity={explosionOpacity}
                          />
                          {/* Partículas de explosión que se dispersan */}
                          {[0, 1, 2, 3, 4, 5, 6, 7].map(i => {
                            const angle = (i / 8) * Math.PI * 2;
                            const distance = 50 * explosionProgress;
                            const px = 50 + Math.cos(angle) * distance;
                            const py = ball.y + Math.sin(angle) * distance;
                            return (
                              <circle
                                key={`particle-${i}`}
                                cx={px}
                                cy={py}
                                r={Math.max(1, 4 - explosionProgress * 3)}
                                fill={BUTTON_COLORS[ball.note.button]}
                                opacity={explosionOpacity}
                              />
                            );
                          })}
                        </g>
                      );
                    }
                    
                    if (ball.dissolving && ball.dissolvingTime !== undefined) {
                      // Efecto de disolución (fade out)
                      const dissolvingProgress = ball.dissolvingTime / 500; // 0 a 1
                      const dissolvingOpacity = Math.max(0, 1 - dissolvingProgress);
                      
                      return (
                        <circle
                          key={ball.id}
                          cx="50"
                          cy={ball.y}
                          r="24"
                          fill={BUTTON_COLORS[ball.note.button]}
                          opacity={dissolvingOpacity}
                          style={{
                            transition: 'opacity 0.1s',
                          }}
                        />
                      );
                    }
                    
                    return (
                      <circle
                        key={ball.id}
                        cx="50"
                        cy={ball.y}
                        r="24"
                        fill={BUTTON_COLORS[ball.note.button]}
                        opacity={ball.hit ? 0.3 : 1}
                        style={{
                          transition: 'opacity 0.1s',
                          filter: ball.hit ? 'brightness(0.5)' : 'none',
                        }}
                      />
                    );
                  })}
              </svg>
            </div>
          ))}
        </div>
      </div>

      {/* Game Controls */}
      <div className="game-controls">
        <div className="song-selector">
          <label>Fitxer de melodia:</label>
          <input
            type="file"
            accept=".txt"
            onChange={handleFileUpload}
            disabled={gameActive}
            style={{ cursor: gameActive ? 'not-allowed' : 'pointer' }}
          />
          {loadedFileName && <span style={{ marginLeft: '10px', fontSize: '0.9em', color: '#666' }}>📄 {loadedFileName}</span>}
        </div>

        <div className="speed-selector">
          <label>Velocitat:</label>
          <div style={{ display: 'flex', gap: '8px' }}>
            {[
              { label: 'Meitat', value: 0.5 },
              { label: 'Normal', value: 1 },
              { label: 'Ràpid', value: 2 },
              { label: 'Molt ràpid', value: 3 }
            ].map(speed => (
              <button
                key={speed.value}
                onClick={() => setBallSpeedMultiplier(speed.value)}
                disabled={gameActive}
                style={{
                  padding: '8px 12px',
                  backgroundColor: ballSpeedMultiplier === speed.value ? '#4CAF50' : '#555',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: gameActive ? 'not-allowed' : 'pointer',
                  fontWeight: ballSpeedMultiplier === speed.value ? 'bold' : 'normal'
                }}
              >
                {speed.label}
              </button>
            ))}
          </div>
        </div>

        <button
          className={`btn btn-start ${!connected && !DEMO_MODE ? 'disabled' : ''}`}
          onClick={startGame}
          disabled={!connected && !DEMO_MODE}
        >
          {connected || DEMO_MODE ? '▶️ Comença el joc' : '❌ Connecta el receptor primer'}
        </button>
      </div>

      <button className="btn btn-stop" onClick={stopGame}>
        ⏹️ Parar joc
      </button>

      {/* Demo Mode Controls */}
      {DEMO_MODE && gameActive && (
        <div className="demo-controls" style={{ marginTop: '20px', padding: '15px', backgroundColor: 'rgba(255, 255, 255, 0.1)', borderRadius: '8px' }}>
          <h3>🎮 Simulador de Botons</h3>
          {[1, 2, 3].map(deviceId => (
            <div key={deviceId} style={{ marginBottom: '15px' }}>
              <div style={{ marginBottom: '8px' }}>
                <strong>MiniMIDI {deviceId}:</strong>
              </div>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                {[1, 2, 3, 4].map(button => (
                  <button
                    key={`${deviceId}-${button}`}
                    onClick={() => simulateButtonPress(deviceId, button)}
                    style={{
                      padding: '10px 15px',
                      backgroundColor: BUTTON_COLORS[button],
                      color: '#fff',
                      border: 'none',
                      borderRadius: '4px',
                      cursor: 'pointer',
                      fontWeight: 'bold',
                      opacity: 0.8,
                      transition: 'opacity 0.2s',
                    }}
                    onMouseEnter={e => e.target.style.opacity = '1'}
                    onMouseLeave={e => e.target.style.opacity = '0.8'}
                  >
                    Botó {button}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
