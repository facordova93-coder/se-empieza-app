/**
 * ============================================================
 * "Se empieza todos los días"
 * App anti-procrastinación emocional
 * ============================================================
 *
 * ARQUITECTURA:
 * - React con hooks (useState, useEffect, useRef)
 * - Tailwind CSS para estilos
 * - Estado local (preparado para escalar a Zustand/Redux + backend)
 * - Datos mock para simular comunidad
 *
 * ESCALABILIDAD FUTURA:
 * - Autenticación: Firebase Auth o Auth0
 * - Backend: Supabase o Node + Express + PostgreSQL
 * - Notificaciones: Service Workers + Push API
 * - Comunidad real: WebSockets (Socket.io) o Supabase Realtime
 * - Analytics: Mixpanel para seguimiento de comportamiento
 * ============================================================
 */

import { useState, useEffect, useRef } from "react";

// ============================================================
// DATOS MOCK - Simula comunidad y usuarios
// ============================================================

const MOCK_COMMUNITY = [
  { id: 1, name: "Mariana R.", avatar: "M", time: "hace 3 min", message: "Hoy empecé aunque no quería. Solo 5 minutos y ya.", emotion: "ansiedad", reactions: { fuego: 12, corazón: 8 } },
  { id: 2, name: "Carlos V.", avatar: "C", time: "hace 15 min", message: "Avancé 10 minutos en ese proyecto que llevaba semanas evitando.", emotion: "miedo", reactions: { fuego: 7, corazón: 15 } },
  { id: 3, name: "Sofia L.", avatar: "S", time: "hace 1 hora", message: "No tenía ganas pero empecé. Eso es suficiente por hoy.", emotion: "flojera", reactions: { fuego: 21, corazón: 9 } },
  { id: 4, name: "Diego M.", avatar: "D", time: "hace 2 horas", message: "La confusión era paralizante. Rompí en partes pequeñas y ya.", emotion: "confusión", reactions: { fuego: 5, corazón: 18 } },
  { id: 5, name: "Ana P.", avatar: "A", time: "hace 3 horas", message: "Día 7 seguidos. No lo creía posible.", emotion: "ansiedad", reactions: { fuego: 34, corazón: 22 } },
  { id: 6, name: "Luis F.", avatar: "L", time: "hace 5 horas", message: "Me bloqueé, cerré todo y volví a empezar más pequeño.", emotion: "miedo", reactions: { fuego: 9, corazón: 11 } },
];

const EMOTION_MAP = {
  miedo: { label: "Miedo", color: "#E07B54", bg: "bg-amber-50", text: "text-amber-700", border: "border-amber-200", tip: "El miedo dice que algo importa. Empieza solo 2 minutos." },
  ansiedad: { label: "Ansiedad", color: "#7B9ED9", bg: "bg-blue-50", text: "text-blue-700", border: "border-blue-200", tip: "La ansiedad quiere protegerte. Hazlo tan pequeño que no pueda asustarse." },
  flojera: { label: "Flojera", color: "#9B8EC4", bg: "bg-purple-50", text: "text-purple-700", border: "border-purple-200", tip: "La flojera es energía mal dirigida. Solo empieza, el cuerpo sigue." },
  confusión: { label: "Confusión", color: "#6BAE8E", bg: "bg-emerald-50", text: "text-emerald-700", border: "border-emerald-200", tip: "La confusión pide claridad. ¿Cuál es el primer paso más obvio?" },
};

const MOTIVATIONAL_MESSAGES = [
  "Estás aquí. Eso ya es algo.",
  "No necesitas ganas. Ya empezaste.",
  "Cada minuto cuenta.",
  "Hazlo pequeño. Luego más.",
  "No perfectamente. Solo hazlo.",
  "La resistencia es normal. Sigue.",
  "Ya eres alguien que empieza.",
];

const TIMER_OPTIONS = [5, 10, 25];

// ============================================================
// COMPONENTE: Header
// ============================================================
function Header({ activeTab, setActiveTab, stats }) {
  const tabs = [
    { id: "daily", label: "Hoy", icon: "◎" },
    { id: "action", label: "Acción", icon: "▷" },
    { id: "close", label: "Cierre", icon: "✓" },
    { id: "progress", label: "Progreso", icon: "↗" },
    { id: "community", label: "Círculo", icon: "⊕" },
  ];

  return (
    <header style={{ fontFamily: "'Georgia', serif" }} className="relative z-10">
      {/* Top bar */}
      <div className="text-center pt-8 pb-4 px-6">
        <p className="text-xs tracking-[0.3em] uppercase text-stone-400 mb-1">cada día es un nuevo comienzo</p>
        <h1 className="text-2xl font-normal text-stone-800 leading-tight">
          Se empieza <em className="italic">todos los días</em>
        </h1>
        {/* Streak badge */}
        <div className="inline-flex items-center gap-2 mt-3 px-4 py-1.5 bg-amber-50 border border-amber-200 rounded-full">
          <span className="text-amber-600 text-sm">🔥</span>
          <span className="text-xs text-amber-700 font-medium">{stats.streak} días seguidos</span>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex border-b border-stone-100 bg-white/80 backdrop-blur-sm overflow-x-auto">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex-1 min-w-0 flex flex-col items-center gap-0.5 py-3 px-2 text-xs transition-all duration-200 ${
              activeTab === tab.id
                ? "text-stone-800 border-b-2 border-stone-800 -mb-px"
                : "text-stone-400 hover:text-stone-600"
            }`}
          >
            <span className="text-base">{tab.icon}</span>
            <span className="truncate">{tab.label}</span>
          </button>
        ))}
      </nav>
    </header>
  );
}

// ============================================================
// COMPONENTE: Flujo Diario (Pantalla Principal)
// ============================================================
function DailyFlow({ onStartAction, stats }) {
  const [step, setStep] = useState(1); // 1: qué evitas, 2: emoción, 3: primer paso
  const [task, setTask] = useState("");
  const [emotion, setEmotion] = useState("");
  const [minStep, setMinStep] = useState("");

  // Genera un "primer paso mínimo" a partir de la tarea
  const generateMinStep = (taskText, emotionKey) => {
    const starters = ["Abrir el documento de", "Escribir solo 3 líneas sobre", "Buscar 5 minutos información de", "Mandar un mensaje relacionado con", "Hacer un borrador de"];
    const starter = starters[Math.floor(Math.random() * starters.length)];
    return `${starter} ${taskText.toLowerCase().replace(/\.$/, "")}`;
  };

  const handleStepOne = () => {
    if (task.trim().length > 2) setStep(2);
  };

  const handleStepTwo = (selectedEmotion) => {
    setEmotion(selectedEmotion);
    setMinStep(generateMinStep(task, selectedEmotion));
    setStep(3);
  };

  const handleStart = () => {
    onStartAction({ task, emotion, minStep });
  };

  const emotionInfo = emotion ? EMOTION_MAP[emotion] : null;

  return (
    <div className="p-6 space-y-6">
      {/* Step indicator */}
      <div className="flex gap-2 justify-center">
        {[1, 2, 3].map((s) => (
          <div
            key={s}
            className={`h-1.5 rounded-full transition-all duration-500 ${
              s === step ? "w-8 bg-stone-700" : s < step ? "w-4 bg-stone-400" : "w-4 bg-stone-200"
            }`}
          />
        ))}
      </div>

      {/* Step 1: ¿Qué estás evitando? */}
      {step === 1 && (
        <div className="space-y-5 animate-fade-in">
          <div>
            <p className="text-xs text-stone-400 uppercase tracking-widest mb-2">pregunta del día</p>
            <h2 className="text-xl text-stone-800" style={{ fontFamily: "Georgia, serif" }}>
              ¿Qué estás<br /><em>evitando hoy?</em>
            </h2>
          </div>

          <textarea
            value={task}
            onChange={(e) => setTask(e.target.value)}
            placeholder="Esa cosa que llevas días aplazando..."
            rows={3}
            className="w-full p-4 rounded-2xl border border-stone-200 bg-stone-50 text-stone-700 placeholder-stone-300 resize-none focus:outline-none focus:border-stone-400 focus:bg-white transition-all text-sm"
            style={{ fontFamily: "Georgia, serif" }}
          />

          <p className="text-xs text-stone-400 italic text-center">
            "No necesitas ganas, necesitas empezar"
          </p>

          <button
            onClick={handleStepOne}
            disabled={task.trim().length < 3}
            className="w-full py-3.5 rounded-2xl bg-stone-800 text-white text-sm font-medium disabled:opacity-30 disabled:cursor-not-allowed hover:bg-stone-700 active:scale-95 transition-all"
          >
            Continuar →
          </button>
        </div>
      )}

      {/* Step 2: ¿Qué emoción hay detrás? */}
      {step === 2 && (
        <div className="space-y-5 animate-fade-in">
          <div>
            <p className="text-xs text-stone-400 uppercase tracking-widest mb-2">entendiendo el bloqueo</p>
            <h2 className="text-xl text-stone-800" style={{ fontFamily: "Georgia, serif" }}>
              ¿Qué emoción<br /><em>hay detrás?</em>
            </h2>
          </div>

          {/* Tarea seleccionada */}
          <div className="p-3 bg-stone-50 rounded-xl border border-stone-100">
            <p className="text-xs text-stone-400 mb-0.5">Estás evitando:</p>
            <p className="text-sm text-stone-700 font-medium">{task}</p>
          </div>

          {/* Opciones de emoción */}
          <div className="grid grid-cols-2 gap-3">
            {Object.entries(EMOTION_MAP).map(([key, val]) => (
              <button
                key={key}
                onClick={() => handleStepTwo(key)}
                className={`p-4 rounded-2xl border-2 text-left transition-all active:scale-95 hover:shadow-md ${val.bg} ${val.border}`}
              >
                <p className={`text-sm font-medium ${val.text}`}>{val.label}</p>
                <p className="text-xs text-stone-400 mt-0.5">{val.tip.split(".")[0]}.</p>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Step 3: Primer paso mínimo */}
      {step === 3 && emotionInfo && (
        <div className="space-y-5 animate-fade-in">
          <div>
            <p className="text-xs text-stone-400 uppercase tracking-widest mb-2">acción mínima</p>
            <h2 className="text-xl text-stone-800" style={{ fontFamily: "Georgia, serif" }}>
              Tu <em>primer paso</em><br />de hoy
            </h2>
          </div>

          {/* Insight emocional */}
          <div className={`p-4 rounded-2xl ${emotionInfo.bg} border ${emotionInfo.border}`}>
            <p className={`text-xs font-medium uppercase tracking-wider ${emotionInfo.text} mb-1`}>
              {emotionInfo.label} detectada
            </p>
            <p className="text-sm text-stone-600">{emotionInfo.tip}</p>
          </div>

          {/* Paso mínimo generado */}
          <div className="p-5 rounded-2xl bg-stone-800 text-white">
            <p className="text-xs text-stone-400 uppercase tracking-widest mb-2">hazlo pequeño →</p>
            <p className="text-base" style={{ fontFamily: "Georgia, serif" }}>{minStep}</p>
          </div>

          <p className="text-xs text-stone-400 italic text-center">
            "Hazlo pequeño. Luego más."
          </p>

          <button
            onClick={handleStart}
            className="w-full py-4 rounded-2xl text-white text-sm font-medium active:scale-95 transition-all shadow-lg"
            style={{ background: "linear-gradient(135deg, #2D2D2D 0%, #4A4A4A 100%)" }}
          >
            Empiezo aunque no quiera ▷
          </button>

          <button
            onClick={() => { setStep(1); setTask(""); setEmotion(""); }}
            className="w-full py-2 text-xs text-stone-400 hover:text-stone-600 transition-colors"
          >
            Empezar de nuevo
          </button>
        </div>
      )}
    </div>
  );
}

// ============================================================
// COMPONENTE: Modo Acción (Timer)
// ============================================================
function ActionMode({ currentTask, onComplete }) {
  const [selectedTime, setSelectedTime] = useState(null);
  const [timeLeft, setTimeLeft] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [isDone, setIsDone] = useState(false);
  const [msgIndex, setMsgIndex] = useState(0);
  const intervalRef = useRef(null);

  // Rota mensajes motivadores cada 30s
  useEffect(() => {
    if (!isRunning) return;
    const msgInterval = setInterval(() => {
      setMsgIndex((i) => (i + 1) % MOTIVATIONAL_MESSAGES.length);
    }, 8000);
    return () => clearInterval(msgInterval);
  }, [isRunning]);

  // Timer countdown
  useEffect(() => {
    if (!isRunning) return;
    intervalRef.current = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          clearInterval(intervalRef.current);
          setIsRunning(false);
          setIsDone(true);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(intervalRef.current);
  }, [isRunning]);

  const startTimer = (minutes) => {
    setSelectedTime(minutes);
    setTimeLeft(minutes * 60);
    setIsRunning(true);
    setIsDone(false);
  };

  const togglePause = () => setIsRunning((r) => !r);
  const stopTimer = () => {
    clearInterval(intervalRef.current);
    setIsRunning(false);
    setSelectedTime(null);
    setTimeLeft(0);
  };

  const formatTime = (secs) => {
    const m = Math.floor(secs / 60).toString().padStart(2, "0");
    const s = (secs % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  };

  const progress = selectedTime ? ((selectedTime * 60 - timeLeft) / (selectedTime * 60)) * 100 : 0;

  return (
    <div className="p-6 space-y-6">
      <div>
        <p className="text-xs text-stone-400 uppercase tracking-widest mb-2">modo acción</p>
        <h2 className="text-xl text-stone-800" style={{ fontFamily: "Georgia, serif" }}>
          <em>Empieza</em> aunque<br />no quieras
        </h2>
      </div>

      {/* Tarea actual */}
      {currentTask?.minStep && (
        <div className="p-4 rounded-2xl bg-stone-50 border border-stone-100">
          <p className="text-xs text-stone-400 mb-1">Tu paso de hoy:</p>
          <p className="text-sm text-stone-700" style={{ fontFamily: "Georgia, serif" }}>{currentTask.minStep}</p>
        </div>
      )}

      {/* Timer display */}
      {selectedTime ? (
        <div className="space-y-6">
          {/* Círculo de progreso */}
          <div className="flex flex-col items-center">
            <div className="relative w-44 h-44">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="44" fill="none" stroke="#f5f5f4" strokeWidth="4" />
                <circle
                  cx="50" cy="50" r="44"
                  fill="none"
                  stroke="#292524"
                  strokeWidth="4"
                  strokeDasharray={`${2 * Math.PI * 44}`}
                  strokeDashoffset={`${2 * Math.PI * 44 * (1 - progress / 100)}`}
                  strokeLinecap="round"
                  style={{ transition: "stroke-dashoffset 1s linear" }}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-3xl font-light text-stone-800" style={{ fontFamily: "Georgia, serif" }}>
                  {formatTime(timeLeft)}
                </span>
                <span className="text-xs text-stone-400 mt-1">{selectedTime} min</span>
              </div>
            </div>
          </div>

          {/* Mensaje motivador */}
          <div className="text-center min-h-8">
            <p className="text-sm text-stone-500 italic transition-all" style={{ fontFamily: "Georgia, serif" }}>
              "{MOTIVATIONAL_MESSAGES[msgIndex]}"
            </p>
          </div>

          {/* Controles */}
          {!isDone ? (
            <div className="flex gap-3">
              <button
                onClick={togglePause}
                className="flex-1 py-3 rounded-2xl border-2 border-stone-800 text-stone-800 text-sm font-medium hover:bg-stone-800 hover:text-white active:scale-95 transition-all"
              >
                {isRunning ? "Pausar" : "Reanudar"}
              </button>
              <button
                onClick={stopTimer}
                className="py-3 px-5 rounded-2xl border border-stone-200 text-stone-400 text-sm hover:border-stone-400 active:scale-95 transition-all"
              >
                Detener
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-center">
                <p className="text-emerald-700 font-medium">¡Lo hiciste! 🎉</p>
                <p className="text-xs text-emerald-600 mt-1">Completaste {selectedTime} minutos de acción real.</p>
              </div>
              <button
                onClick={onComplete}
                className="w-full py-3 rounded-2xl bg-stone-800 text-white text-sm font-medium active:scale-95 transition-all"
              >
                Ir a cerrar el día →
              </button>
            </div>
          )}
        </div>
      ) : (
        /* Selección de tiempo */
        <div className="space-y-4">
          <p className="text-sm text-stone-500 text-center">¿Cuánto tiempo puedes darle?</p>
          <div className="grid grid-cols-3 gap-3">
            {TIMER_OPTIONS.map((min) => (
              <button
                key={min}
                onClick={() => startTimer(min)}
                className="py-6 rounded-2xl border-2 border-stone-200 hover:border-stone-800 active:scale-95 transition-all group"
              >
                <p className="text-2xl text-stone-700 font-light group-hover:text-stone-900" style={{ fontFamily: "Georgia, serif" }}>{min}</p>
                <p className="text-xs text-stone-400">min</p>
              </button>
            ))}
          </div>
          <p className="text-xs text-stone-400 italic text-center">
            "5 minutos es suficiente para empezar"
          </p>
        </div>
      )}
    </div>
  );
}

// ============================================================
// COMPONENTE: Cierre del Día
// ============================================================
function DayClose({ onClose, onUpdateStats }) {
  const [started, setStarted] = useState(null); // true/false
  const [achievement, setAchievement] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = () => {
    if (started === null) return;
    onUpdateStats(started);
    setSubmitted(true);
  };

  const today = new Date().toLocaleDateString("es-MX", { weekday: "long", day: "numeric", month: "long" });

  if (submitted) {
    return (
      <div className="p-6 flex flex-col items-center justify-center min-h-80 text-center space-y-5">
        <div className="text-5xl">
          {started ? "🌱" : "🌙"}
        </div>
        <div>
          <h2 className="text-xl text-stone-800" style={{ fontFamily: "Georgia, serif" }}>
            {started ? <><em>Empezaste.</em> Eso es todo.</> : <>Mañana<br /><em>se empieza de nuevo.</>}
          </h2>
          <p className="text-sm text-stone-400 mt-3">
            {started
              ? "No importa cuánto. Importa que empezaste. Se empieza todos los días."
              : "No pasa nada. Cada día es un nuevo comienzo. Mañana es una oportunidad."}
          </p>
        </div>
        {achievement && (
          <div className="p-4 bg-stone-50 rounded-2xl border border-stone-100 text-left w-full">
            <p className="text-xs text-stone-400 mb-1">Lo que lograste hoy:</p>
            <p className="text-sm text-stone-600 italic" style={{ fontFamily: "Georgia, serif" }}>"{achievement}"</p>
          </div>
        )}
        <button
          onClick={onClose}
          className="py-3 px-8 rounded-2xl border border-stone-200 text-stone-500 text-sm hover:border-stone-400 transition-all"
        >
          Ver mi progreso
        </button>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <p className="text-xs text-stone-400 uppercase tracking-widest mb-2">cierre del día</p>
        <h2 className="text-xl text-stone-800" style={{ fontFamily: "Georgia, serif" }}>
          {today}
        </h2>
      </div>

      {/* ¿Empezaste? */}
      <div className="space-y-3">
        <p className="text-sm text-stone-600">¿Lograste empezar hoy?</p>
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={() => setStarted(true)}
            className={`py-4 rounded-2xl border-2 text-sm font-medium transition-all active:scale-95 ${
              started === true
                ? "border-emerald-500 bg-emerald-50 text-emerald-700"
                : "border-stone-200 text-stone-500 hover:border-stone-400"
            }`}
          >
            Sí, empecé ✓
          </button>
          <button
            onClick={() => setStarted(false)}
            className={`py-4 rounded-2xl border-2 text-sm font-medium transition-all active:scale-95 ${
              started === false
                ? "border-stone-500 bg-stone-50 text-stone-700"
                : "border-stone-200 text-stone-500 hover:border-stone-400"
            }`}
          >
            No pude hoy
          </button>
        </div>
      </div>

      {/* ¿Qué lograste? */}
      {started && (
        <div className="space-y-2">
          <p className="text-sm text-stone-600">¿Qué lograste? (opcional)</p>
          <textarea
            value={achievement}
            onChange={(e) => setAchievement(e.target.value)}
            placeholder="Aunque sea pequeño, escríbelo..."
            rows={3}
            className="w-full p-4 rounded-2xl border border-stone-200 bg-stone-50 text-stone-700 placeholder-stone-300 resize-none focus:outline-none focus:border-stone-400 transition-all text-sm"
            style={{ fontFamily: "Georgia, serif" }}
          />
        </div>
      )}

      <p className="text-xs text-stone-400 italic text-center">
        "Se empieza todos los días. Incluso cuando no sale perfecto."
      </p>

      <button
        onClick={handleSubmit}
        disabled={started === null}
        className="w-full py-3.5 rounded-2xl bg-stone-800 text-white text-sm font-medium disabled:opacity-30 disabled:cursor-not-allowed hover:bg-stone-700 active:scale-95 transition-all"
      >
        Cerrar el día
      </button>
    </div>
  );
}

// ============================================================
// COMPONENTE: Progreso
// ============================================================
function Progress({ stats }) {
  const milestones = [1, 3, 7, 14, 21, 30, 60, 100];
  const nextMilestone = milestones.find((m) => m > stats.streak) || 100;
  const prevMilestone = milestones.filter((m) => m <= stats.streak).pop() || 0;
  const milestoneProgress = ((stats.streak - prevMilestone) / (nextMilestone - prevMilestone)) * 100;

  return (
    <div className="p-6 space-y-6">
      <div>
        <p className="text-xs text-stone-400 uppercase tracking-widest mb-2">tu progreso</p>
        <h2 className="text-xl text-stone-800" style={{ fontFamily: "Georgia, serif" }}>
          Lo que has<br /><em>construido</em>
        </h2>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 gap-3">
        {[
          { label: "Días seguidos", value: stats.streak, icon: "🔥", sub: "racha actual" },
          { label: "Tareas iniciadas", value: stats.tasksStarted, icon: "◎", sub: "esta semana" },
          { label: "Días totales", value: stats.totalDays, icon: "📆", sub: "desde el inicio" },
          { label: "Minutos de acción", value: stats.totalMinutes, icon: "⏱", sub: "en total" },
        ].map((stat) => (
          <div key={stat.label} className="p-4 rounded-2xl bg-stone-50 border border-stone-100">
            <p className="text-2xl mb-1">{stat.icon}</p>
            <p className="text-2xl font-light text-stone-800" style={{ fontFamily: "Georgia, serif" }}>{stat.value}</p>
            <p className="text-xs text-stone-400">{stat.sub}</p>
          </div>
        ))}
      </div>

      {/* Milestone progress */}
      <div className="p-4 rounded-2xl border border-stone-100 space-y-3">
        <div className="flex justify-between text-xs text-stone-400">
          <span>Racha: {stats.streak} días</span>
          <span>Próximo: {nextMilestone} días</span>
        </div>
        <div className="h-2 bg-stone-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-stone-700 rounded-full transition-all duration-1000"
            style={{ width: `${Math.min(milestoneProgress, 100)}%` }}
          />
        </div>
        <p className="text-xs text-stone-500 text-center">
          {nextMilestone - stats.streak} días para llegar a {nextMilestone} 🎯
        </p>
      </div>

      {/* Historial visual (últimos 14 días mock) */}
      <div>
        <p className="text-xs text-stone-400 uppercase tracking-widest mb-3">últimos 14 días</p>
        <div className="grid grid-cols-7 gap-2">
          {Array.from({ length: 14 }, (_, i) => {
            const started = i < stats.streak || Math.random() > 0.4;
            return (
              <div
                key={i}
                className={`aspect-square rounded-lg ${started ? "bg-stone-700" : "bg-stone-100"}`}
                title={started ? "Empezaste" : "No registrado"}
              />
            );
          })}
        </div>
        <p className="text-xs text-stone-400 mt-2 text-center">
          ■ Días que empezaste
        </p>
      </div>

      <div className="p-4 rounded-2xl bg-stone-800 text-white text-center">
        <p className="text-sm italic" style={{ fontFamily: "Georgia, serif" }}>
          "Ya eres alguien que empieza."
        </p>
      </div>
    </div>
  );
}

// ============================================================
// COMPONENTE: Tarjeta de comunidad
// ============================================================
function CommunityCard({ member, onReact }) {
  const [reactions, setReactions] = useState(member.reactions);
  const [reacted, setReacted] = useState({ fuego: false, corazón: false });

  const handleReact = (type) => {
    if (reacted[type]) return;
    setReactions((r) => ({ ...r, [type]: r[type] + 1 }));
    setReacted((r) => ({ ...r, [type]: true }));
  };

  const emotionInfo = EMOTION_MAP[member.emotion];

  return (
    <div className="p-4 rounded-2xl bg-white border border-stone-100 shadow-sm space-y-3">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div
          className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-medium text-white flex-shrink-0"
          style={{ background: emotionInfo.color }}
        >
          {member.avatar}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-stone-700">{member.name}</p>
          <p className="text-xs text-stone-400">{member.time}</p>
        </div>
        <span className={`text-xs px-2 py-0.5 rounded-full ${emotionInfo.bg} ${emotionInfo.text}`}>
          {emotionInfo.label}
        </span>
      </div>

      {/* Message */}
      <p className="text-sm text-stone-600" style={{ fontFamily: "Georgia, serif" }}>
        "{member.message}"
      </p>

      {/* Reactions */}
      <div className="flex gap-2">
        {[
          { type: "fuego", emoji: "🔥" },
          { type: "corazón", emoji: "❤️" },
        ].map(({ type, emoji }) => (
          <button
            key={type}
            onClick={() => handleReact(type)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs transition-all active:scale-95 ${
              reacted[type]
                ? "border-stone-400 bg-stone-100 text-stone-700"
                : "border-stone-200 text-stone-400 hover:border-stone-400"
            }`}
          >
            {emoji} {reactions[type]}
          </button>
        ))}
      </div>
    </div>
  );
}

// ============================================================
// COMPONENTE: Comunidad Simulada
// ============================================================
function Community() {
  const [showPost, setShowPost] = useState(false);
  const [newMessage, setNewMessage] = useState("");
  const [posts, setPosts] = useState(MOCK_COMMUNITY);
  const [selectedEmotion, setSelectedEmotion] = useState("");

  const handlePost = () => {
    if (!newMessage.trim() || !selectedEmotion) return;
    const newPost = {
      id: Date.now(),
      name: "Tú",
      avatar: "T",
      time: "ahora",
      message: newMessage,
      emotion: selectedEmotion,
      reactions: { fuego: 0, corazón: 0 },
    };
    setPosts([newPost, ...posts]);
    setNewMessage("");
    setSelectedEmotion("");
    setShowPost(false);
  };

  return (
    <div className="p-6 space-y-5">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs text-stone-400 uppercase tracking-widest mb-2">comunidad</p>
          <h2 className="text-xl text-stone-800" style={{ fontFamily: "Georgia, serif" }}>
            Tu <em>círculo</em>
          </h2>
        </div>
        <button
          onClick={() => setShowPost(!showPost)}
          className="px-4 py-2 rounded-xl bg-stone-800 text-white text-xs font-medium active:scale-95 transition-all"
        >
          + Compartir
        </button>
      </div>

      {/* Nuevo post */}
      {showPost && (
        <div className="p-4 rounded-2xl border-2 border-stone-200 bg-stone-50 space-y-3">
          <p className="text-sm text-stone-600">¿Qué quieres compartir con tu círculo?</p>
          <textarea
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Hoy empecé aunque no quería..."
            rows={2}
            className="w-full p-3 rounded-xl border border-stone-200 bg-white text-stone-700 placeholder-stone-300 resize-none focus:outline-none text-sm"
          />
          <div className="flex flex-wrap gap-2">
            {Object.entries(EMOTION_MAP).map(([key, val]) => (
              <button
                key={key}
                onClick={() => setSelectedEmotion(key)}
                className={`px-3 py-1 rounded-full text-xs border transition-all ${
                  selectedEmotion === key
                    ? `${val.bg} ${val.border} ${val.text} border-2`
                    : "border-stone-200 text-stone-400"
                }`}
              >
                {val.label}
              </button>
            ))}
          </div>
          <button
            onClick={handlePost}
            disabled={!newMessage.trim() || !selectedEmotion}
            className="w-full py-2.5 rounded-xl bg-stone-800 text-white text-sm disabled:opacity-30 active:scale-95 transition-all"
          >
            Compartir
          </button>
        </div>
      )}

      {/* Info del círculo */}
      <div className="flex items-center gap-2 p-3 rounded-xl bg-amber-50 border border-amber-100">
        <span className="text-lg">⊕</span>
        <div>
          <p className="text-xs font-medium text-amber-700">Círculo de 8 personas</p>
          <p className="text-xs text-amber-600">6 empezaron hoy</p>
        </div>
      </div>

      {/* Feed */}
      <div className="space-y-3">
        {posts.map((member) => (
          <CommunityCard key={member.id} member={member} />
        ))}
      </div>

      <p className="text-xs text-stone-400 italic text-center pb-2">
        "No estás solo/a en esto."
      </p>
    </div>
  );
}

// ============================================================
// COMPONENTE PRINCIPAL: App
// ============================================================
export default function App() {
  const [activeTab, setActiveTab] = useState("daily");
  const [currentTask, setCurrentTask] = useState(null);

  // Estado global de estadísticas (simula perfil de usuario)
  const [stats, setStats] = useState({
    streak: 4,
    tasksStarted: 7,
    totalDays: 12,
    totalMinutes: 85,
  });

  const handleStartAction = (taskData) => {
    setCurrentTask(taskData);
    setActiveTab("action");
    setStats((s) => ({ ...s, tasksStarted: s.tasksStarted + 1 }));
  };

  const handleTimerComplete = () => {
    setActiveTab("close");
    setStats((s) => ({ ...s, totalMinutes: s.totalMinutes + (currentTask?.selectedTime || 10) }));
  };

  const handleDayClose = (started) => {
    if (started) {
      setStats((s) => ({
        ...s,
        streak: s.streak + 1,
        totalDays: s.totalDays + 1,
      }));
    }
    setActiveTab("progress");
  };

  return (
    <div
      className="min-h-screen max-w-md mx-auto flex flex-col"
      style={{
        background: "linear-gradient(180deg, #FAFAF9 0%, #F5F4F0 100%)",
        fontFamily: "system-ui, sans-serif",
      }}
    >
      {/* Estilos globales para animaciones */}
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in {
          animation: fadeIn 0.35s ease-out;
        }
      `}</style>

      {/* Header fijo */}
      <Header activeTab={activeTab} setActiveTab={setActiveTab} stats={stats} />

      {/* Contenido con scroll */}
      <main className="flex-1 overflow-y-auto">
        {activeTab === "daily" && (
          <DailyFlow onStartAction={handleStartAction} stats={stats} />
        )}
        {activeTab === "action" && (
          <ActionMode currentTask={currentTask} onComplete={handleTimerComplete} />
        )}
        {activeTab === "close" && (
          <DayClose onClose={() => setActiveTab("progress")} onUpdateStats={handleDayClose} />
        )}
        {activeTab === "progress" && (
          <Progress stats={stats} />
        )}
        {activeTab === "community" && (
          <Community />
        )}
      </main>

      {/* Footer con frase */}
      <footer className="text-center py-4 px-6 border-t border-stone-100">
        <p className="text-xs text-stone-300 italic" style={{ fontFamily: "Georgia, serif" }}>
          Se empieza todos los días.
        </p>
      </footer>
    </div>
  );
}
