import React, { useState, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { initializeApp } from 'firebase/app';
import { 
  getAuth, 
  onAuthStateChanged,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut
} from 'firebase/auth';
import { 
  getFirestore, 
  collection, 
  doc, 
  setDoc, 
  onSnapshot, 
  addDoc, 
  updateDoc,
  deleteDoc
} from 'firebase/firestore';
import { 
  Trophy, 
  CheckCircle, 
  Clock, 
  LogOut, 
  PlusCircle, 
  Settings, 
  AlertCircle,
  Medal,
  CalendarDays,
  ShieldCheck,
  Ban,
  Flame,
  Sparkles,
  ChevronRight,
  X,
  Phone,
  Eye,
  EyeOff,
  History,
  ScrollText,
  Star,
  FileText,
  Trash2,
  RotateCcw,
  Pencil
} from 'lucide-react';

// Portal — renderiza filhos direto no body, escapando de transforms/filters dos pais
// Isso corrige modais com position:fixed que ficam presos dentro de containers animados
const Portal = ({ children }) => createPortal(children, document.body);

// ── Dicionário de Nomes de Times em Português Brasileiro ─────────────────────
// Cobre todas as seleções possíveis da Copa do Mundo 2026 e outras competições.
// Usado tanto no import (salvar já em PT) quanto no display (traduzir nomes em inglês já cadastrados).
const TEAM_NAMES_PT = {
  // América do Norte, Central e Caribe
  'Mexico': 'México', 'United States': 'Estados Unidos', 'USA': 'Estados Unidos',
  'Canada': 'Canadá', 'Honduras': 'Honduras', 'Costa Rica': 'Costa Rica',
  'Panama': 'Panamá', 'Guatemala': 'Guatemala', 'El Salvador': 'El Salvador',
  'Trinidad and Tobago': 'Trinidad e Tobago', 'Jamaica': 'Jamaica',
  'Haiti': 'Haiti', 'Cuba': 'Cuba', 'Curaçao': 'Curaçao',
  'Antigua and Barbuda': 'Antígua e Barbuda', 'Barbados': 'Barbados',
  'Belize': 'Belize', 'Dominican Republic': 'República Dominicana',
  'Grenada': 'Granada', 'Guyana': 'Guiana', 'Martinique': 'Martinica',
  'Nicaragua': 'Nicarágua', 'Puerto Rico': 'Porto Rico',
  'Saint Kitts and Nevis': 'São Cristóvão e Nevis',
  'Saint Lucia': 'Santa Lúcia',
  'Saint Vincent and the Grenadines': 'São Vicente e Granadinas',
  'Suriname': 'Suriname',
  // América do Sul
  'Brazil': 'Brasil', 'Argentina': 'Argentina', 'Uruguay': 'Uruguai',
  'Colombia': 'Colômbia', 'Chile': 'Chile', 'Peru': 'Peru',
  'Ecuador': 'Equador', 'Bolivia': 'Bolívia', 'Paraguay': 'Paraguai',
  'Venezuela': 'Venezuela',
  // Europa
  'France': 'França', 'Germany': 'Alemanha', 'Spain': 'Espanha',
  'England': 'Inglaterra', 'Portugal': 'Portugal', 'Italy': 'Itália',
  'Netherlands': 'Holanda', 'Belgium': 'Bélgica', 'Croatia': 'Croácia',
  'Switzerland': 'Suíça', 'Denmark': 'Dinamarca', 'Poland': 'Polônia',
  'Sweden': 'Suécia', 'Norway': 'Noruega', 'Austria': 'Áustria',
  'Czech Republic': 'República Tcheca', 'Czechia': 'República Tcheca',
  'Hungary': 'Hungria', 'Scotland': 'Escócia', 'Wales': 'País de Gales',
  'Turkey': 'Turquia', 'Türkiye': 'Turquia', 'Greece': 'Grécia',
  'Ukraine': 'Ucrânia', 'Serbia': 'Sérvia', 'Romania': 'Romênia',
  'Slovakia': 'Eslováquia', 'Slovenia': 'Eslovênia', 'Albania': 'Albânia',
  'Iceland': 'Islândia', 'Finland': 'Finlândia', 'Russia': 'Rússia',
  'Bosnia and Herzegovina': 'Bósnia e Herzegovina',
  'North Macedonia': 'Macedônia do Norte', 'Kosovo': 'Kosovo',
  'Montenegro': 'Montenegro', 'Bulgaria': 'Bulgária',
  'Republic of Ireland': 'República da Irlanda', 'Ireland': 'Irlanda',
  'Northern Ireland': 'Irlanda do Norte', 'Luxembourg': 'Luxemburgo',
  'Georgia': 'Geórgia', 'Armenia': 'Armênia', 'Azerbaijan': 'Azerbaijão',
  'Kazakhstan': 'Cazaquistão', 'Belarus': 'Belarus', 'Lithuania': 'Lituânia',
  'Latvia': 'Letônia', 'Estonia': 'Estônia', 'Cyprus': 'Chipre',
  'Malta': 'Malta', 'Andorra': 'Andorra', 'San Marino': 'San Marino',
  'Faroe Islands': 'Ilhas Feroe', 'Gibraltar': 'Gibraltar',
  'Moldova': 'Moldávia', 'Liechtenstein': 'Liechtenstein',
  // África
  'Morocco': 'Marrocos', 'Senegal': 'Senegal', 'Cameroon': 'Camarões',
  'Ghana': 'Gana', 'Nigeria': 'Nigéria', 'Egypt': 'Egito',
  'Tunisia': 'Tunísia', 'Algeria': 'Argélia', 'South Africa': 'África do Sul',
  'Mali': 'Mali', 'Ivory Coast': 'Costa do Marfim',
  "Côte d'Ivoire": 'Costa do Marfim', 'DR Congo': 'RD Congo',
  'Democratic Republic of Congo': 'RD Congo', 'Congo DR': 'RD Congo',
  'Zambia': 'Zâmbia', 'Gabon': 'Gabão', 'Kenya': 'Quênia',
  'Ethiopia': 'Etiópia', 'Uganda': 'Uganda', 'Tanzania': 'Tanzânia',
  'Angola': 'Angola', 'Mozambique': 'Moçambique', 'Zimbabwe': 'Zimbábue',
  'Benin': 'Benin', 'Burkina Faso': 'Burkina Faso', 'Guinea': 'Guiné',
  'Equatorial Guinea': 'Guiné Equatorial', 'Guinea-Bissau': 'Guiné-Bissau',
  'Libya': 'Líbia', 'Sudan': 'Sudão', 'Togo': 'Togo',
  'Cape Verde': 'Cabo Verde', 'Rwanda': 'Ruanda', 'Comoros': 'Comores',
  'Gambia': 'Gâmbia', 'Sierra Leone': 'Serra Leoa', 'Liberia': 'Libéria',
  'Mauritania': 'Mauritânia', 'Niger': 'Níger', 'Chad': 'Chade',
  'Congo': 'Congo', 'Namibia': 'Namíbia', 'Botswana': 'Botsuana',
  'Lesotho': 'Lesoto', 'Eswatini': 'Essuatíni', 'Swaziland': 'Essuatíni',
  'Madagascar': 'Madagáscar', 'Malawi': 'Maláui',
  // Ásia
  'Japan': 'Japão', 'South Korea': 'Coreia do Sul',
  'Korea Republic': 'Coreia do Sul', 'Korea DPR': 'Coreia do Norte',
  'North Korea': 'Coreia do Norte', 'Australia': 'Austrália',
  'Iran': 'Irã', 'Islamic Republic of Iran': 'Irã',
  'Saudi Arabia': 'Arábia Saudita', 'Qatar': 'Catar',
  'China': 'China', 'China PR': 'China',
  'United Arab Emirates': 'Emirados Árabes Unidos', 'Iraq': 'Iraque',
  'Jordan': 'Jordânia', 'Uzbekistan': 'Uzbequistão', 'Oman': 'Omã',
  'Bahrain': 'Bahrein', 'Kuwait': 'Kuwait', 'Thailand': 'Tailândia',
  'Vietnam': 'Vietnã', 'Philippines': 'Filipinas',
  'Indonesia': 'Indonésia', 'Malaysia': 'Malásia', 'Singapore': 'Singapura',
  'India': 'Índia', 'Pakistan': 'Paquistão', 'Afghanistan': 'Afeganistão',
  'Bangladesh': 'Bangladesh', 'Sri Lanka': 'Sri Lanka', 'Nepal': 'Nepal',
  'Myanmar': 'Mianmar', 'Cambodia': 'Camboja',
  'Tajikistan': 'Tadjiquistão', 'Kyrgyzstan': 'Quirguistão',
  'Turkmenistan': 'Turcomenistão', 'Lebanon': 'Líbano', 'Syria': 'Síria',
  'Palestine': 'Palestina', 'Yemen': 'Iêmen',
  // Oceania
  'New Zealand': 'Nova Zelândia', 'Fiji': 'Fiji',
  'Papua New Guinea': 'Papua Nova Guiné',
  'Solomon Islands': 'Ilhas Salomão', 'Vanuatu': 'Vanuatu',
  'Samoa': 'Samoa', 'Tahiti': 'Taiti', 'New Caledonia': 'Nova Caledônia',
};

// Retorna o nome do time em PT-BR, ou o nome original se não encontrado no dicionário.
// Seguro para nomes já em português — retorna sem alterar.
const translateTeam = (name) => (name ? (TEAM_NAMES_PT[name] || name) : name);

// Configuração do Firebase fornecida
const firebaseConfig = {   // ← troca "customConfig" por "firebaseConfig"
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};


const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// Forçado para 'bolao-pro-v1' para você encontrar facilmente a pasta no seu console do Firebase
const appId = 'bolao-pro-v1';

// Regras Rígidas de Caminho do Firestore para o Ambiente
const getCollectionPath = (collectionName) => collection(db, 'artifacts', appId, 'public', 'data', collectionName);
const getDocPath = (collectionName, documentId) => doc(db, 'artifacts', appId, 'public', 'data', collectionName, documentId);

// Lógica Principal de Cálculo de Pontos do Bolão
const calculatePoints = (predA, predB, resA, resB) => {
  const pA = parseInt(predA);
  const pB = parseInt(predB);
  const rA = parseInt(resA);
  const rB = parseInt(resB);

  if ([pA, pB, rA, rB].some(isNaN)) return 0;
  if (pA === rA && pB === rB) return 3;
  if (pA === pB && rA === rB) return 1;
  if (pA > pB && rA > rB) return 1;
  if (pA < pB && rA < rB) return 1;
  return 0;
};

// ── Utilitários de Telefone ──────────────────────────────────────────────────
// Converte telefone para e-mail fake usado internamente no Firebase Auth
const phoneToEmail = (phone) => `${phone.replace(/\D/g, '')}@bolao.app`;

// Valida se o telefone tem exatamente 11 dígitos (DDD + 9 dígitos)
const isValidPhone = (phone) => phone.replace(/\D/g, '').length === 11;

// Aplica máscara visual: (11) 9 9999-9999
const applyPhoneMask = (value) => {
  const d = value.replace(/\D/g, '').slice(0, 11);
  if (d.length <= 2)  return d;
  if (d.length <= 3)  return `(${d.slice(0,2)}) ${d.slice(2)}`;
  if (d.length <= 7)  return `(${d.slice(0,2)}) ${d.slice(2,3)} ${d.slice(3)}`;
  return `(${d.slice(0,2)}) ${d.slice(2,3)} ${d.slice(3,7)}-${d.slice(7)}`;
};

const formatDate = (dateString) => {
  const d = new Date(dateString);
  const day   = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const hour  = String(d.getHours()).padStart(2, '0');
  const min   = String(d.getMinutes()).padStart(2, '0');
  return `${day}/${month} às ${hour}:${min}`;
};

const Toast = ({ message, type = 'info', onClose }) => (
  <div className={`fixed top-6 left-1/2 -translate-x-1/2 p-4 rounded-2xl shadow-[0_10px_40px_-10px_rgba(0,0,0,0.5)] text-white flex items-center gap-3 z-50 animate-slide-down backdrop-blur-xl border ${
    type === 'error' 
      ? 'bg-rose-950/80 border-rose-500/50 shadow-rose-500/20' 
      : 'bg-emerald-950/80 border-emerald-500/50 shadow-emerald-500/20'
  }`}>
    {type === 'error' ? <AlertCircle size={22} className="text-rose-400" /> : <CheckCircle size={22} className="text-emerald-400" />}
    <span className="font-medium tracking-wide">{message}</span>
    <button onClick={onClose} aria-label="Fechar notificação" className="ml-2 text-white/50 hover:text-white transition-colors bg-white/5 hover:bg-white/10 rounded-full p-1">
      <X size={16} />
    </button>
  </div>
);

const Input = ({ label, ...props }) => (
  <div className="flex flex-col gap-1.5 w-full relative group">
    {label && <label className="text-xs font-semibold text-zinc-400 uppercase tracking-wider ml-1 group-focus-within:text-emerald-400 transition-colors">{label}</label>}
    <input 
      {...props} 
      className={`w-full bg-zinc-900/50 text-zinc-100 px-4 py-3.5 rounded-xl border border-zinc-800/80 focus:border-emerald-500/50 focus:bg-zinc-900 focus:ring-4 focus:ring-emerald-500/10 outline-none transition-all placeholder:text-zinc-600 ${props.className || ''}`}
    />
  </div>
);

// Componente de senha com olhinho para mostrar/ocultar caracteres
const PasswordInput = ({ label, value, onChange, name, placeholder, required, minLength, showMatchIndicator, matchValue }) => {
  const [visible, setVisible] = useState(false);
  const matches  = matchValue !== undefined && value.length > 0 && value === matchValue;
  const mismatch = matchValue !== undefined && value.length > 0 && value !== matchValue;

  return (
    <div className="flex flex-col gap-1.5 w-full relative group">
      {label && (
        <label className="text-xs font-semibold text-zinc-400 uppercase tracking-wider ml-1 group-focus-within:text-emerald-400 transition-colors flex items-center gap-2">
          {label}
          {showMatchIndicator && value.length > 0 && (
            <span className={`text-[10px] font-bold flex items-center gap-1 ${matches ? 'text-emerald-400' : 'text-rose-400'}`}>
              {matches ? <CheckCircle size={11}/> : <X size={11}/>}
              {matches ? 'Senhas iguais' : 'Senhas diferentes'}
            </span>
          )}
        </label>
      )}
      <div className="relative">
        <input
          name={name}
          type={visible ? 'text' : 'password'}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          required={required}
          minLength={minLength}
          className={`w-full bg-zinc-900/50 text-zinc-100 px-4 py-3.5 pr-12 rounded-xl border focus:bg-zinc-900 focus:ring-4 focus:ring-emerald-500/10 outline-none transition-all placeholder:text-zinc-600 ${
            showMatchIndicator && value.length > 0
              ? matches  ? 'border-emerald-500/50'
              : mismatch ? 'border-rose-500/40'
              : 'border-zinc-800/80'
              : 'border-zinc-800/80 focus:border-emerald-500/50'
          }`}
        />
        <button
          type="button"
          onClick={() => setVisible(v => !v)}
          aria-label={visible ? 'Ocultar senha' : 'Mostrar senha'}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-emerald-400 transition-colors p-1"
        >
          {visible ? <EyeOff size={18}/> : <Eye size={18}/>}
        </button>
      </div>
    </div>
  );
};

const AuthScreen = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [phoneTouched, setPhoneTouched] = useState(false);
  const [formData, setFormData] = useState({
    phone: '', password: '', confirmPassword: '',
    firstName: '', lastName: '', dob: '', pixKey: '', nickname: ''
  });

  const phoneValid = isValidPhone(formData.phone);
  const phoneError = phoneTouched && !phoneValid;

  const handlePhoneChange = (e) => {
    setPhoneTouched(true);
    setFormData({ ...formData, phone: applyPhoneMask(e.target.value) });
  };

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (!phoneValid) return setError('Digite um número de telefone válido com 11 dígitos (DDD + número).');

    setLoading(true);
    const fakeEmail = phoneToEmail(formData.phone);

    try {
      if (isLogin) {
        await signInWithEmailAndPassword(auth, fakeEmail, formData.password);
      } else {
        if (formData.password !== formData.confirmPassword) throw new Error('As senhas não coincidem.');
        if (formData.password.length < 8) throw new Error('A senha deve ter no mínimo 8 caracteres.');
        if (!formData.nickname || !formData.firstName) throw new Error('Preencha os campos obrigatórios.');

        const userCredential = await createUserWithEmailAndPassword(auth, fakeEmail, formData.password);
        const user = userCredential.user;

        await setDoc(getDocPath('userProfiles', user.uid), {
          uid: user.uid,
          phone: formData.phone.replace(/\D/g, ''),
          firstName: formData.firstName,
          lastName: formData.lastName,
          dob: formData.dob,
          pixKey: formData.pixKey,
          nickname: formData.nickname,
          isAdmin: false,
          totalPoints: 0,
          createdAt: new Date().toISOString()
        });
      }
    } catch (err) {
      let msg = err.message.replace('Firebase:', '').trim();
      if (err.code === 'auth/invalid-credential')    msg = 'Telefone ou senha incorretos.';
      if (err.code === 'auth/email-already-in-use')  msg = 'Este número já está cadastrado.';
      if (err.code === 'auth/weak-password')          msg = 'Senha muito fraca. Use ao menos 8 caracteres.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 flex items-center justify-center p-4 relative font-sans">
      <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] bg-emerald-600/10 blur-[120px] rounded-full animate-float pointer-events-none"></div>
      <div className="absolute bottom-[-20%] right-[-10%] w-[60%] h-[60%] bg-indigo-600/10 blur-[120px] rounded-full animate-float-delayed pointer-events-none"></div>

      <div className="bg-zinc-900 p-8 sm:p-10 rounded-[2rem] shadow-2xl w-full max-w-lg border border-zinc-800/50 z-10 relative animate-slide-up-fade">
        
        {/* Ícone topo */}
        <div className="absolute -top-12 left-1/2 -translate-x-1/2">
          <div className="bg-zinc-950 p-4 rounded-2xl border border-zinc-800 shadow-[0_0_30px_rgba(16,185,129,0.15)]">
            <Trophy size={40} className="text-emerald-400 drop-shadow-[0_0_15px_rgba(16,185,129,0.5)]" />
          </div>
        </div>

        <div className="text-center mt-6 mb-10">
          <h2 className="text-4xl font-black text-white tracking-tighter">
            Bolão <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-400">PRO</span>
          </h2>
          <p className="text-zinc-400 text-sm mt-2 font-medium">
            {isLogin ? 'Bem-vindo de volta, lenda.' : 'Junte-se à elite dos palpites.'}
          </p>
        </div>

        {error && (
          <div className="bg-rose-950/50 border border-rose-500/30 text-rose-400 p-4 rounded-xl mb-6 text-sm flex items-start gap-3 animate-shake">
            <AlertCircle size={20} className="shrink-0" />
            <span className="font-medium leading-relaxed">{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Campos só no cadastro */}
          {!isLogin && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 animate-slide-up-fade">
              <Input label="Nome" name="firstName" placeholder="Seu nome" required onChange={handleChange} />
              <Input label="Sobrenome" name="lastName" placeholder="Seu sobrenome" onChange={handleChange} />
              <div className="sm:col-span-2">
                <Input label="Apelido (Ranking)" name="nickname" placeholder="Como quer ser chamado?" required onChange={handleChange} />
              </div>
              <Input label="Nascimento" name="dob" type="date" onChange={handleChange} className="[&::-webkit-calendar-picker-indicator]:filter-[invert(1)]" />
              <Input label="Chave PIX" name="pixKey" placeholder="Para os prêmios" onChange={handleChange} />
            </div>
          )}

          {/* Telefone */}
          <div className="flex flex-col gap-1.5 w-full relative group">
            <label className={`text-xs font-semibold uppercase tracking-wider ml-1 transition-colors flex items-center gap-2 ${
              phoneError ? 'text-rose-400' : 'text-zinc-400 group-focus-within:text-emerald-400'
            }`}>
              <Phone size={12} />
              Número de Telefone
              {phoneError && <span className="normal-case font-medium">— 11 dígitos obrigatórios</span>}
              {phoneTouched && phoneValid && (
                <span className="text-emerald-400 normal-case font-medium flex items-center gap-1">
                  <CheckCircle size={11}/> válido
                </span>
              )}
            </label>
            <div className="relative">
              <input
                type="tel"
                inputMode="numeric"
                placeholder="(11) 9 9999-9999"
                value={formData.phone}
                onChange={handlePhoneChange}
                onBlur={() => setPhoneTouched(true)}
                required
                className={`w-full bg-zinc-900/50 text-zinc-100 px-4 py-3.5 pl-12 rounded-xl border focus:bg-zinc-900 focus:ring-4 outline-none transition-all placeholder:text-zinc-600 font-mono tracking-wider text-lg ${
                  phoneError
                    ? 'border-rose-500/50 focus:ring-rose-500/10'
                    : phoneTouched && phoneValid
                    ? 'border-emerald-500/40 focus:ring-emerald-500/10'
                    : 'border-zinc-800/80 focus:border-emerald-500/50 focus:ring-emerald-500/10'
                }`}
              />
              <Phone size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" />
            </div>
            <p className="text-[10px] text-zinc-600 ml-1 font-medium">DDD + 9 dígitos. Ex: (11) 9 9999-9999</p>
          </div>

          {/* Senha */}
          <PasswordInput
            label="Senha"
            name="password"
            placeholder="••••••••"
            required
            minLength="8"
            value={formData.password}
            onChange={handleChange}
          />

          {!isLogin && (
            <PasswordInput
              label="Confirmar Senha"
              name="confirmPassword"
              placeholder="••••••••"
              required
              minLength="8"
              value={formData.confirmPassword}
              onChange={handleChange}
              showMatchIndicator={true}
              matchValue={formData.password}
            />
          )}

          <button type="submit" disabled={loading} className="group relative w-full bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-black text-lg py-4 rounded-xl transition-all duration-300 disabled:opacity-50 mt-8 overflow-hidden shadow-[0_0_20px_rgba(16,185,129,0.3)] hover:shadow-[0_0_30px_rgba(16,185,129,0.5)] hover:-translate-y-0.5">
            <div className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/30 to-transparent -translate-x-full group-hover:animate-shimmer"></div>
            <span className="relative flex items-center justify-center gap-2">
              {loading ? 'Processando...' : (isLogin ? 'Entrar no Jogo' : 'Criar Conta PRO')}
              {!loading && <ChevronRight size={20} className="group-hover:translate-x-1 transition-transform" />}
            </span>
          </button>
        </form>

        <div className="mt-8 text-center">
          <button onClick={() => { setIsLogin(!isLogin); setError(null); }} className="text-sm font-semibold text-zinc-400 hover:text-emerald-400 transition-colors">
            {isLogin ? 'Novo por aqui? Crie sua conta.' : 'Já é PRO? Faça login.'}
          </button>
        </div>
      </div>
    </div>
  );
};

const AdminPanel = ({ games, predictions, userProfiles, showToast, plusConfig, onSavePlusConfig }) => {
  const [newGame, setNewGame]       = useState({ teamA: '', teamB: '', deadline: '', matchDate: '' });
  const [loading, setLoading]       = useState(false);
  const [cfgForm, setCfgForm]       = useState({ price: plusConfig?.price || '', pixKey: plusConfig?.pixKey || '' });

  // ── Copa do Mundo 2026 ─────────────────────────────────────────────────────
  const [wcApiKey, setWcApiKey]     = useState('');
  const [wcLoading, setWcLoading]   = useState(false);
  const [wcPreview, setWcPreview]   = useState([]); // jogos buscados antes de importar

  // ── Gerar PDF de Palpites ──────────────────────────────────────────────────
  const [pdfLoading, setPdfLoading] = useState(false);

  const generatePalpitesPDF = async () => {
    setPdfLoading(true);
    try {
      const { default: jsPDF } = await import('jspdf');
      const { default: autoTable } = await import('jspdf-autotable');

      const doc  = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
      const pageW = doc.internal.pageSize.getWidth();
      const now  = new Date().toLocaleString('pt-BR', {
        day: '2-digit', month: '2-digit', year: 'numeric',
        hour: '2-digit', minute: '2-digit'
      });

      const allParticipants = userProfiles.filter(u => !u.isAdmin);
      const plusUsers       = allParticipants.filter(u => u.isPlus);
      const outrosUsers     = allParticipants.filter(u => !u.isPlus);
      const totalJogos      = games.length;
      const totalPalpites   = predictions.length;
      const totalParticip   = allParticipants.length;

      // ── Capa / Cabeçalho ─────────────────────────────────────────────────────
      // Faixa verde topo
      doc.setFillColor(16, 185, 129);
      doc.rect(0, 0, pageW, 32, 'F');

      doc.setTextColor(255, 255, 255);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(18);
      doc.text('Bolao PRO — Comprovante de Palpites', pageW / 2, 13, { align: 'center' });
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.text(`Gerado em: ${now}`, pageW / 2, 23, { align: 'center' });

      // ── Caixas de resumo ──────────────────────────────────────────────────────
      const boxes = [
        { label: 'Total de Jogos',    value: String(totalJogos),    color: [16, 185, 129] },
        { label: 'Total de Palpites', value: String(totalPalpites), color: [99, 102, 241] },
        { label: 'Participantes',     value: String(totalParticip), color: [245, 158, 11] },
        { label: 'Assinantes Plus',   value: String(plusUsers.length), color: [192, 38, 211] },
      ];
      const boxW = (pageW - 20) / 4;
      boxes.forEach((box, i) => {
        const bx = 10 + i * boxW;
        const by = 38;
        doc.setFillColor(...box.color);
        doc.roundedRect(bx, by, boxW - 3, 18, 2, 2, 'F');
        doc.setTextColor(255, 255, 255);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(13);
        doc.text(box.value, bx + (boxW - 3) / 2, by + 8, { align: 'center' });
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(7);
        doc.text(box.label, bx + (boxW - 3) / 2, by + 14, { align: 'center' });
      });

      let y = 64;

      // ── Função auxiliar: bloco por participante ───────────────────────────────
      const drawUserBlock = (user, badgeLabel, badgeColor) => {
        const userPreds = predictions.filter(p => p.userId === user.uid);
        if (userPreds.length === 0) return;

        if (y > 245) { doc.addPage(); y = 15; }

        // Cabeçalho do participante
        doc.setFillColor(30, 30, 34);
        doc.roundedRect(10, y, pageW - 20, 13, 2, 2, 'F');

        // Avatar inicial
        doc.setFillColor(...badgeColor);
        doc.roundedRect(13, y + 2, 9, 9, 1, 1, 'F');
        doc.setTextColor(255, 255, 255);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(7);
        doc.text((user.nickname || '?').charAt(0).toUpperCase(), 17.5, y + 8, { align: 'center' });

        // Nome e badge
        doc.setFontSize(10);
        doc.setTextColor(255, 255, 255);
        doc.text(user.nickname || 'Sem apelido', 25, y + 8.5);

        // Badge Plus / Outro
        doc.setFillColor(...badgeColor);
        const badgeX = pageW - 40;
        doc.roundedRect(badgeX, y + 3, 28, 7, 1.5, 1.5, 'F');
        doc.setFontSize(7);
        doc.setTextColor(255, 255, 255);
        doc.text(badgeLabel, badgeX + 14, y + 8, { align: 'center' });

        // Pontos totais
        const totalPts = userPreds.reduce((s, p) => s + (p.pointsEarned || 0), 0);
        doc.setFontSize(8);
        doc.setTextColor(200, 200, 200);
        doc.text(`${userPreds.length} palpite(s)  |  ${totalPts} pts`, badgeX - 5, y + 8.5, { align: 'right' });

        y += 15;

        // Tabela de palpites do usuário
        const rows = userPreds.map(pred => {
          const game = games.find(g => g.id === pred.gameId);
          const partida     = game ? `${translateTeam(game.teamA)} x ${translateTeam(game.teamB)}` : '—';
          const dataJogo    = game?.matchDate
            ? new Date(game.matchDate).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })
            : '—';
          const placar      = `${pred.predictedScoreA} x ${pred.predictedScoreB}`;
          const resultado   = game?.status === 'finished' ? `${game.scoreA} x ${game.scoreB}` : 'Aguardando';
          const pontos      = game?.status === 'finished' ? String(pred.pointsEarned ?? 0) : '—';
          const acerto      = game?.status === 'finished'
            ? (pred.pointsEarned === 3 ? 'Na Mosca!' : pred.pointsEarned === 1 ? 'Na Trave' : 'Errou')
            : '—';
          return [partida, dataJogo, placar, resultado, pontos, acerto];
        });

        autoTable(doc, {
          startY: y,
          head: [['Partida', 'Data', 'Palpite', 'Resultado', 'Pts', 'Acerto']],
          body: rows,
          margin: { left: 10, right: 10 },
          styles: { fontSize: 7.5, cellPadding: 2, textColor: [40, 40, 40] },
          headStyles: { fillColor: [24, 24, 27], textColor: [255, 255, 255], fontStyle: 'bold', fontSize: 7.5 },
          alternateRowStyles: { fillColor: [248, 248, 248] },
          columnStyles: {
            0: { cellWidth: 58 },
            1: { cellWidth: 26, halign: 'center' },
            2: { cellWidth: 22, halign: 'center' },
            3: { cellWidth: 22, halign: 'center' },
            4: { cellWidth: 14, halign: 'center' },
            5: { cellWidth: 28, halign: 'center' },
          },
          didParseCell: (data) => {
            if (data.column.index === 5 && data.section === 'body') {
              const val = data.cell.raw;
              if      (val === 'Na Mosca!') data.cell.styles.textColor = [16, 185, 129];
              else if (val === 'Na Trave')  data.cell.styles.textColor = [59, 130, 246];
              else if (val === 'Errou')     data.cell.styles.textColor = [239, 68, 68];
            }
          },
        });

        y = doc.lastAutoTable.finalY + 6;
      };

      // ── Seção: Assinantes Plus ─────────────────────────────────────────────
      if (plusUsers.length > 0) {
        if (y > 260) { doc.addPage(); y = 15; }
        doc.setFillColor(192, 38, 211);
        doc.rect(10, y, pageW - 20, 1, 'F');
        doc.setTextColor(192, 38, 211);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(11);
        doc.text('ASSINANTES PLUS', 10, y + 7);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8);
        doc.setTextColor(130, 130, 130);
        doc.text(`${plusUsers.length} assinante(s)`, pageW - 10, y + 7, { align: 'right' });
        y += 12;

        for (const user of plusUsers) {
          drawUserBlock(user, '★ PLUS', [192, 38, 211]);
        }
      }

      // ── Seção: Outros Participantes ────────────────────────────────────────
      const outrosComPalpite = outrosUsers.filter(u => predictions.some(p => p.userId === u.uid));
      if (outrosComPalpite.length > 0) {
        if (y > 260) { doc.addPage(); y = 15; }
        doc.setFillColor(99, 102, 241);
        doc.rect(10, y, pageW - 20, 1, 'F');
        doc.setTextColor(99, 102, 241);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(11);
        doc.text('OUTROS PARTICIPANTES', 10, y + 7);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8);
        doc.setTextColor(130, 130, 130);
        doc.text(`${outrosComPalpite.length} participante(s)`, pageW - 10, y + 7, { align: 'right' });
        y += 12;

        for (const user of outrosComPalpite) {
          drawUserBlock(user, 'OUTROS', [99, 102, 241]);
        }
      }

      // ── Rodapé em todas as páginas ─────────────────────────────────────────
      const pageCount = doc.internal.getNumberOfPages();
      for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setDrawColor(220, 220, 220);
        doc.line(10, 288, pageW - 10, 288);
        doc.setFontSize(7.5);
        doc.setTextColor(160, 160, 160);
        doc.setFont('helvetica', 'normal');
        doc.text(`Bolão PRO  •  Comprovante gerado em ${now}  •  Página ${i} de ${pageCount}`, pageW / 2, 293, { align: 'center' });
      }

      doc.save(`bolao-palpites-${new Date().toISOString().slice(0, 10)}.pdf`);
      showToast('PDF gerado com sucesso! 📄');
    } catch (err) {
      console.error(err);
      showToast('Erro ao gerar PDF. Verifique o console.', 'error');
    }
    setPdfLoading(false);
  };
  // ──────────────────────────────────────────────────────────────────────────

  // Proxy Netlify — evita bloqueio de CORS do football-data.org em produção
  const PROXY_URL = '/.netlify/functions/football-proxy';

  const fetchWorldCupMatches = async () => {
    if (!wcApiKey.trim()) return showToast('Insira a API Key do football-data.org.', 'error');
    setWcLoading(true);
    setWcPreview([]);
    try {
      const res  = await fetch(`${PROXY_URL}?stage=GROUP_STAGE`, {
        headers: { 'X-Auth-Token': wcApiKey.trim() }
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      setWcPreview(data.matches || []);
      showToast(`${(data.matches || []).length} jogos da fase de grupos encontrados!`);
    } catch (err) {
      showToast(`Erro ao buscar jogos: ${err.message}`, 'error');
    }
    setWcLoading(false);
  };

  const importWorldCupGames = async () => {
    if (!wcPreview.length) return showToast('Busque os jogos antes de importar.', 'error');
    setWcLoading(true);
    let count = 0;
    for (const match of wcPreview) {
      const extId = String(match.id);
      if (games.some(g => g.externalId === extId)) continue; // já importado
      const matchDate = match.utcDate; // ISO UTC string
      const deadline  = new Date(new Date(matchDate).getTime() - 60 * 1000).toISOString();
      await addDoc(getCollectionPath('games'), {
        teamA: translateTeam(match.homeTeam.name),
        teamB: translateTeam(match.awayTeam.name),
        group: match.group || '',
        matchDate,
        deadline,
        prize: '',
        status: 'open',
        scoreA: null,
        scoreB: null,
        externalId: extId,
        competition: 'FIFA World Cup 2026',
        createdAt: new Date().toISOString()
      });
      count++;
    }
    showToast(count > 0 ? `${count} jogos importados com sucesso! 🌍` : 'Nenhum jogo novo para importar (todos já existem).', count > 0 ? 'info' : 'error');
    setWcPreview([]);
    setWcLoading(false);
  };

  const updateWorldCupResults = async () => {
    if (!wcApiKey.trim()) return showToast('Insira a API Key para atualizar resultados.', 'error');
    setWcLoading(true);
    try {
      const res  = await fetch(`${PROXY_URL}?stage=GROUP_STAGE&status=FINISHED`, {
        headers: { 'X-Auth-Token': wcApiKey.trim() }
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data    = await res.json();
      const finished = data.matches || [];
      let updated = 0;
      for (const match of finished) {
        const extId = String(match.id);
        const game  = games.find(g => g.externalId === extId && g.status !== 'finished');
        if (!game) continue;
        const home = match.score?.fullTime?.home;
        const away = match.score?.fullTime?.away;
        if (home === null || home === undefined) continue;
        await saveResult(game.id, home, away);
        updated++;
      }
      showToast(updated > 0 ? `${updated} resultado(s) atualizado(s)! 🏆` : 'Nenhum resultado novo disponível.');
    } catch (err) {
      showToast(`Erro ao atualizar: ${err.message}`, 'error');
    }
    setWcLoading(false);
  };
  // ──────────────────────────────────────────────────────────────────────────

  // Sincroniza form de config quando plusConfig carrega do Firestore
  React.useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- sincroniza o formulario com o Firestore
    if (plusConfig) setCfgForm({ price: plusConfig.price || '', pixKey: plusConfig.pixKey || '' });
  }, [plusConfig]);

  const handleCreateGame = async (e) => {
    e.preventDefault();
    if (new Date(newGame.deadline) < new Date())
      return showToast('O encerramento de apostas deve ser no futuro!', 'error');
    setLoading(true);
    try {
      await addDoc(getCollectionPath('games'), {
        teamA: newGame.teamA, teamB: newGame.teamB,
        deadline: newGame.deadline,
        matchDate: newGame.matchDate,
        status: 'open', scoreA: null, scoreB: null,
        createdAt: new Date().toISOString()
      });
      showToast('Jogo cadastrado com sucesso!');
      setNewGame({ teamA: '', teamB: '', deadline: '', matchDate: '' });
    } catch { showToast('Erro ao cadastrar jogo.', 'error'); }
    setLoading(false);
  };

  const saveResult = async (gameId, scoreA, scoreB) => {
    try {
      await updateDoc(getDocPath('games', gameId), {
        scoreA: parseInt(scoreA), scoreB: parseInt(scoreB), status: 'finished'
      });
      const gamePreds = predictions.filter(p => p.gameId === gameId && p.status === 'active');
      const pts = {};
      for (let pred of gamePreds) {
        const p = calculatePoints(pred.predictedScoreA, pred.predictedScoreB, scoreA, scoreB);
        await updateDoc(getDocPath('predictions', pred.id), { pointsEarned: p });
        if (p > 0) pts[pred.userId] = (pts[pred.userId] || 0) + p;
      }
      for (const [uid, p] of Object.entries(pts)) {
        const profile = userProfiles.find(u => u.uid === uid);
        if (profile) await updateDoc(getDocPath('userProfiles', uid), { totalPoints: (profile.totalPoints || 0) + p });
      }
      showToast('Resultado lançado e Ranking atualizado!');
    } catch { showToast('Erro ao processar resultados.', 'error'); }
  };

  // Zera o placar: reverte pontos, reabre o jogo para palpites
  const resetResult = async (gameId) => {
    try {
      const gamePreds = predictions.filter(p => p.gameId === gameId);
      for (const pred of gamePreds) {
        const pts = pred.pointsEarned || 0;
        if (pts > 0) {
          const profile = userProfiles.find(u => u.uid === pred.userId);
          if (profile) {
            await updateDoc(getDocPath('userProfiles', pred.userId), {
              totalPoints: Math.max(0, (profile.totalPoints || 0) - pts)
            });
          }
          await updateDoc(getDocPath('predictions', pred.id), { pointsEarned: 0 });
        }
      }
      await updateDoc(getDocPath('games', gameId), { scoreA: null, scoreB: null, status: 'open' });
      showToast('Placar zerado — jogo reaberto para palpites.');
    } catch { showToast('Erro ao zerar placar.', 'error'); }
  };

  // Apaga o jogo e todas as suas predições, revertendo pontos se necessário
  const deleteGame = async (gameId) => {
    try {
      const gamePreds = predictions.filter(p => p.gameId === gameId);
      for (const pred of gamePreds) {
        const pts = pred.pointsEarned || 0;
        if (pts > 0) {
          const profile = userProfiles.find(u => u.uid === pred.userId);
          if (profile) {
            await updateDoc(getDocPath('userProfiles', pred.userId), {
              totalPoints: Math.max(0, (profile.totalPoints || 0) - pts)
            });
          }
        }
        await deleteDoc(getDocPath('predictions', pred.id));
      }
      await deleteDoc(getDocPath('games', gameId));
      showToast('Jogo apagado com sucesso.');
    } catch { showToast('Erro ao apagar jogo.', 'error'); }
  };

  const approvePlus = async (uid) => {
    try {
      await updateDoc(getDocPath('userProfiles', uid), { isPlus: true, plusPending: false });
      showToast('Assinante Plus aprovado!');
    } catch { showToast('Erro ao aprovar.', 'error'); }
  };

  const revokePlus = async (uid) => {
    try {
      await updateDoc(getDocPath('userProfiles', uid), { isPlus: false, plusPending: false });
      showToast('Acesso Plus revogado.');
    } catch { showToast('Erro ao revogar.', 'error'); }
  };

  const handleSaveConfig = async (e) => {
    e.preventDefault();
    if (!cfgForm.price || !cfgForm.pixKey) {
      return showToast('Preencha o preço e a chave PIX antes de salvar.', 'error');
    }
    try {
      await onSavePlusConfig({ price: cfgForm.price, pixKey: cfgForm.pixKey });
      showToast('Configuração Plus salva com sucesso!');
    } catch (err) {
      console.error('[AdminPanel] Erro ao salvar config Plus:', err?.code, err?.message, err);
      showToast(`Erro ao salvar: ${err?.code || err?.message || 'verifique as regras do Firestore'}`, 'error');
    }
  };

  const [gameFilter, setGameFilter]   = useState('all');   // 'all' | 'open' | 'finished'
  const [confirmId, setConfirmId]     = useState(null);     // id do jogo aguardando confirmação de ação
  const [confirmAction, setConfirmAction] = useState(null); // 'delete' | 'reset'
  const [editScores, setEditScores]   = useState({});       // { [gameId]: { sA, sB } }

  const allGames = [...games].sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
  const filteredGames = allGames.filter(g =>
    gameFilter === 'all' ? true : g.status === gameFilter
  );

  const pendingPlus         = userProfiles.filter(u => !u.isAdmin && u.plusPending);
  const plusMembers         = userProfiles.filter(u => !u.isAdmin && u.isPlus);
  const [membersSearch, setMembersSearch] = useState('');
  const filteredMembers = userProfiles.filter(u =>
    !u.isAdmin && (
      (u.nickname || '').toLowerCase().includes(membersSearch.toLowerCase()) ||
      (u.phone || '').includes(membersSearch.replace(/\D/g, ''))
    )
  );

  return (
    <div className="space-y-8 animate-slide-up-fade">

      {/* ── Exportar PDF de Palpites ───────────────────────────────── */}
      <div className="bg-zinc-900/50 p-6 sm:p-8 rounded-[2rem] border border-zinc-800/50 relative overflow-hidden hover:border-emerald-500/20 transition-colors">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-500 to-teal-400 opacity-70"></div>
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="bg-emerald-500/10 p-3 rounded-2xl ring-1 ring-emerald-500/20">
              <FileText className="text-emerald-400 w-6 h-6"/>
            </div>
            <div>
              <h3 className="text-2xl font-black text-white tracking-tight">Comprovante de Palpites</h3>
              <p className="text-zinc-500 text-xs mt-1 font-medium">
                Gera um PDF com todos os palpites organizados por jogo — {predictions.length} palpite(s) de {userProfiles.filter(u => !u.isAdmin).length} participante(s)
              </p>
            </div>
          </div>
          <button
            onClick={generatePalpitesPDF}
            disabled={pdfLoading || predictions.length === 0}
            className="shrink-0 flex items-center gap-3 bg-emerald-500 hover:bg-emerald-400 disabled:opacity-40 disabled:cursor-not-allowed text-zinc-950 font-black px-7 py-3.5 rounded-2xl transition-all shadow-[0_0_20px_rgba(16,185,129,0.3)] hover:shadow-[0_0_30px_rgba(16,185,129,0.5)]"
          >
            {pdfLoading
              ? <><span className="w-4 h-4 border-2 border-zinc-950/30 border-t-zinc-950 rounded-full animate-spin"/><span>Gerando...</span></>
              : <><FileText size={18}/><span>Gerar PDF</span></>
            }
          </button>
        </div>
      </div>

      {/* ── Configuração Plus ──────────────────────────────────────── */}
      <div className="bg-zinc-900/50 p-6 sm:p-8 rounded-[2rem] border border-zinc-800/50 relative overflow-hidden hover:border-fuchsia-500/20 transition-colors">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-fuchsia-500 to-purple-500 opacity-60"></div>
        <div className="flex items-center gap-4 mb-6">
          <div className="bg-fuchsia-500/10 p-3 rounded-2xl ring-1 ring-fuchsia-500/20"><Star className="text-fuchsia-400"/></div>
          <h3 className="text-2xl font-black text-white tracking-tight">Configuração Plus</h3>
        </div>
        <form onSubmit={handleSaveConfig} className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Input label="Preço da Assinatura Plus (R$)" type="number" step="0.01" required value={cfgForm.price} onChange={e => setCfgForm({...cfgForm, price: e.target.value})} />
          <Input label="Chave PIX para receber" required value={cfgForm.pixKey} onChange={e => setCfgForm({...cfgForm, pixKey: e.target.value})} />
          <div className="md:col-span-2">
            <button type="submit" className="bg-fuchsia-600 hover:bg-fuchsia-500 text-white font-black py-3 px-8 rounded-xl transition-all shadow-[0_0_20px_rgba(192,38,211,0.2)]">
              Salvar Configuração
            </button>
          </div>
        </form>
      </div>

      {/* ── Aprovar Assinante Plus ─────────────────────────────────── */}
      <div className="bg-zinc-900/50 p-6 sm:p-8 rounded-[2rem] border border-zinc-800/50 relative overflow-hidden hover:border-amber-500/20 transition-colors">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-amber-500 to-orange-500 opacity-50"></div>
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-4 gap-4">
          <div className="flex items-center gap-4">
            <div className="bg-amber-500/10 p-3 rounded-2xl ring-1 ring-amber-500/20"><ShieldCheck className="text-amber-400"/></div>
            <div>
              <h3 className="text-2xl font-black text-white tracking-tight">Confirmar Pagamento Plus</h3>
              <p className="text-zinc-500 text-xs mt-0.5 font-medium">Verifique se o PIX caiu na sua conta antes de aprovar</p>
            </div>
          </div>
          <span className="bg-amber-500/10 text-amber-400 py-1.5 px-4 rounded-full text-sm font-bold border border-amber-500/20 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse"></span>
            {pendingPlus.length} Aguardando
          </span>
        </div>
        {plusConfig && (
          <div className="bg-zinc-950/60 border border-zinc-800 rounded-xl p-3 mb-5 flex flex-wrap items-center gap-4 text-sm">
            <span className="text-zinc-400">Valor configurado:</span>
            <span className="text-fuchsia-400 font-black">R$ {plusConfig.price}</span>
            <span className="text-zinc-600">|</span>
            <span className="text-zinc-400">PIX:</span>
            <code className="text-emerald-300 font-mono text-xs bg-zinc-900 px-2 py-1 rounded-lg border border-zinc-800 select-all">{plusConfig.pixKey}</code>
          </div>
        )}
        <div className="overflow-x-auto rounded-2xl border border-zinc-800/80 bg-zinc-950/50">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="text-zinc-400 font-semibold uppercase tracking-wider border-b border-zinc-800/80 text-xs">
              <tr>
                <th className="p-5">Membro</th>
                <th className="p-5">Telefone</th>
                <th className="p-5">Chave PIX do membro</th>
                <th className="p-5 text-right">Ação</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/50">
              {pendingPlus.length === 0 ? (
                <tr><td colSpan="4" className="p-10 text-center text-zinc-500 font-medium">Nenhuma solicitação pendente.</td></tr>
              ) : pendingPlus.map(u => (
                <tr key={u.uid} className="hover:bg-zinc-800/30 transition-colors">
                  <td className="p-5 font-bold text-zinc-200">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse shrink-0"></span>
                      {u.nickname || '—'}
                    </div>
                  </td>
                  <td className="p-5 text-zinc-400 font-mono">{u.phone ? applyPhoneMask(u.phone) : '—'}</td>
                  <td className="p-5"><code className="bg-zinc-900 text-emerald-300 px-2 py-1 rounded-lg text-xs border border-zinc-800 select-all">{u.pixKey || '—'}</code></td>
                  <td className="p-5 text-right flex items-center justify-end gap-2">
                    <button onClick={() => approvePlus(u.uid)} className="bg-emerald-500/10 hover:bg-emerald-500 text-emerald-400 hover:text-zinc-950 ring-1 ring-emerald-500/30 font-bold px-5 py-2 rounded-xl transition-all text-xs">
                      ✓ PIX confirmado — Aprovar Plus
                    </button>
                    <button onClick={() => revokePlus(u.uid)} className="bg-zinc-800/50 hover:bg-rose-500/10 text-zinc-500 hover:text-rose-400 ring-1 ring-zinc-700 hover:ring-rose-500/30 font-bold px-4 py-2 rounded-xl transition-all text-xs">
                      Rejeitar
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* ── Copa do Mundo 2026 ─────────────────────────────────────── */}
      <div className="bg-zinc-900/50 p-6 sm:p-8 rounded-[2rem] border border-zinc-800/50 relative overflow-hidden hover:border-sky-500/20 transition-colors">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-sky-500 to-blue-500 opacity-60"></div>
        <div className="flex items-center gap-4 mb-6">
          <div className="bg-sky-500/10 p-3 rounded-2xl ring-1 ring-sky-500/20">
            <span className="text-2xl leading-none">🌍</span>
          </div>
          <div>
            <h3 className="text-2xl font-black text-white tracking-tight">Copa do Mundo 2026</h3>
            <p className="text-zinc-500 text-xs mt-0.5 font-medium">Importar fase de grupos via <span className="text-sky-400 font-bold">football-data.org</span></p>
          </div>
        </div>

        <div className="space-y-4">
          {/* API Key */}
          <div className="flex gap-3">
            <div className="flex-1">
              <Input
                label="API Key — football-data.org (gratuita em football-data.org)"
                type="password"
                placeholder="Cole sua API Key aqui"
                value={wcApiKey}
                onChange={e => setWcApiKey(e.target.value)}
              />
            </div>
          </div>

          {/* Botões de ação */}
          <div className="flex flex-wrap gap-3">
            <button
              onClick={fetchWorldCupMatches}
              disabled={wcLoading || !wcApiKey.trim()}
              className="bg-sky-600 hover:bg-sky-500 disabled:opacity-40 text-white font-bold px-6 py-3 rounded-xl transition-all flex items-center gap-2 shadow-[0_0_15px_rgba(14,165,233,0.2)]"
            >
              {wcLoading ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"/> : <span>🔍</span>}
              Buscar Jogos da Copa
            </button>

            {wcPreview.length > 0 && (
              <button
                onClick={importWorldCupGames}
                disabled={wcLoading}
                className="bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white font-bold px-6 py-3 rounded-xl transition-all flex items-center gap-2 shadow-[0_0_15px_rgba(16,185,129,0.2)]"
              >
                <span>⬇️</span> Importar {wcPreview.length} Jogos
              </button>
            )}

            <button
              onClick={updateWorldCupResults}
              disabled={wcLoading || !wcApiKey.trim()}
              className="bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white font-bold px-6 py-3 rounded-xl transition-all flex items-center gap-2 shadow-[0_0_15px_rgba(99,102,241,0.2)]"
            >
              {wcLoading ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"/> : <span>🔄</span>}
              Atualizar Resultados
            </button>
          </div>

          {/* Info */}
          <div className="bg-zinc-950/60 border border-zinc-800 rounded-xl p-4 text-xs text-zinc-500 space-y-1.5">
            <p className="flex items-start gap-2"><span className="text-sky-400 shrink-0">ℹ️</span> Crie conta gratuita em <span className="text-sky-400 font-bold">football-data.org</span> para obter sua API Key. O plano grátis tem 100 chamadas/dia.</p>
            <p className="flex items-start gap-2"><span className="text-emerald-400 shrink-0">⭐</span> Assinantes <span className="text-fuchsia-400 font-bold">Plus</span> poderão palpitar até <strong className="text-white">1 minuto antes</strong> de cada jogo da Copa começar.</p>
            <p className="flex items-start gap-2"><span className="text-amber-400 shrink-0">⚽</span> Apenas jogos não importados anteriormente serão adicionados (verificação por ID externo).</p>
          </div>

          {/* Preview dos jogos encontrados */}
          {wcPreview.length > 0 && (
            <div className="bg-zinc-950/60 border border-zinc-800 rounded-2xl overflow-hidden">
              <div className="p-4 border-b border-zinc-800 flex items-center justify-between">
                <span className="text-sm font-bold text-zinc-300">Preview — {wcPreview.length} jogos encontrados</span>
                <button onClick={() => setWcPreview([])} className="text-zinc-600 hover:text-zinc-400 transition-colors"><X size={16}/></button>
              </div>
              <div className="max-h-72 overflow-y-auto divide-y divide-zinc-800/60">
                {wcPreview.map(m => {
                  const alreadyImported = games.some(g => g.externalId === String(m.id));
                  return (
                    <div key={m.id} className={`flex items-center justify-between px-4 py-3 text-sm ${alreadyImported ? 'opacity-40' : ''}`}>
                      <span className="text-zinc-400 text-xs font-mono w-24 shrink-0">{m.group}</span>
                      <span className="text-white font-bold flex-1 text-center">{translateTeam(m.homeTeam.name)} <span className="text-zinc-600 font-normal">vs</span> {translateTeam(m.awayTeam.name)}</span>
                      <span className="text-zinc-500 text-xs w-32 text-right shrink-0">{new Date(m.utcDate).toLocaleDateString('pt-BR', { day:'2-digit', month:'2-digit', hour:'2-digit', minute:'2-digit' })}</span>
                      {alreadyImported && <span className="text-emerald-400 text-[10px] font-bold ml-2 shrink-0">✓ já importado</span>}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ── Nova Partida ───────────────────────────────────────────── */}
      <div className="bg-zinc-900/50 p-6 sm:p-8 rounded-[2rem] border border-zinc-800/50 relative overflow-hidden hover:border-emerald-500/20 transition-colors">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-500 to-teal-500 opacity-50"></div>
        <div className="flex items-center gap-4 mb-8">
          <div className="bg-emerald-500/10 p-3 rounded-2xl ring-1 ring-emerald-500/20"><PlusCircle className="text-emerald-400"/></div>
          <h3 className="text-2xl font-black text-white tracking-tight">Nova Partida</h3>
        </div>
        <form onSubmit={handleCreateGame} className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Input label="Time 1" required value={newGame.teamA} onChange={e => setNewGame({...newGame, teamA: e.target.value})} />
          <Input label="Time 2" required value={newGame.teamB} onChange={e => setNewGame({...newGame, teamB: e.target.value})} />
          <Input label="Data da Partida (informativo)" type="datetime-local" value={newGame.matchDate} onChange={e => setNewGame({...newGame, matchDate: e.target.value})} className="[&::-webkit-calendar-picker-indicator]:filter-[invert(1)]" />
          <Input label="Encerramento de Apostas *" type="datetime-local" required value={newGame.deadline} onChange={e => setNewGame({...newGame, deadline: e.target.value})} className="[&::-webkit-calendar-picker-indicator]:filter-[invert(1)]" />
          <div className="md:col-span-2 mt-2">
            <button type="submit" disabled={loading} className="bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-black py-4 px-8 rounded-xl transition-all w-full sm:w-auto">
              Disponibilizar no Bolão
            </button>
          </div>
        </form>
      </div>

      {/* ── Gerenciar Partidas ─────────────────────────────────────── */}
      <div className="bg-zinc-900/50 p-6 sm:p-8 rounded-[2rem] border border-zinc-800/50 relative overflow-hidden hover:border-indigo-500/20 transition-colors">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-indigo-500 to-purple-500 opacity-50"></div>

        {/* Header */}
        <div className="flex items-center justify-between mb-6 flex-wrap gap-4">
          <div className="flex items-center gap-4">
            <div className="bg-indigo-500/10 p-3 rounded-2xl ring-1 ring-indigo-500/20"><Medal className="text-indigo-400"/></div>
            <div>
              <h3 className="text-2xl font-black text-white tracking-tight">Gerenciar Partidas</h3>
              <p className="text-zinc-500 text-xs mt-0.5 font-medium">Placares, exclusões e reabertura para palpites</p>
            </div>
          </div>
          <span className="text-zinc-500 text-sm font-bold">{allGames.length} jogo(s) cadastrado(s)</span>
        </div>

        {/* Filtro */}
        <div className="flex gap-2 mb-6 bg-zinc-950/60 p-1.5 rounded-2xl border border-zinc-800/60 w-fit">
          {[['all','Todos'],['open','Abertos'],['finished','Encerrados']].map(([val, label]) => (
            <button key={val} onClick={() => setGameFilter(val)}
              className={`px-5 py-2 rounded-xl text-sm font-bold transition-all ${
                gameFilter === val
                  ? 'bg-indigo-600 text-white shadow-[0_0_15px_rgba(99,102,241,0.4)]'
                  : 'text-zinc-500 hover:text-zinc-300'
              }`}>
              {label}
            </button>
          ))}
        </div>

        {/* Modal de confirmação inline */}
        {confirmId && (
          <div className="mb-6 bg-rose-950/40 border border-rose-500/30 rounded-2xl p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <p className="text-white font-bold text-sm">
                {confirmAction === 'delete'
                  ? '⚠️ Apagar este jogo? Todos os palpites e pontos serão removidos.'
                  : '⚠️ Zerar placar? Os pontos serão revertidos e o jogo voltará para palpites.'}
              </p>
              <p className="text-zinc-400 text-xs mt-1">Esta ação não pode ser desfeita.</p>
            </div>
            <div className="flex gap-3 shrink-0">
              <button onClick={() => { setConfirmId(null); setConfirmAction(null); }}
                className="px-4 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-sm font-bold transition-all">
                Cancelar
              </button>
              <button onClick={async () => {
                  if (confirmAction === 'delete') await deleteGame(confirmId);
                  else await resetResult(confirmId);
                  setConfirmId(null); setConfirmAction(null);
                }}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-sm font-bold transition-all">
                Confirmar
              </button>
            </div>
          </div>
        )}

        {/* Lista de jogos */}
        <div className="grid gap-4">
          {filteredGames.length === 0 && (
            <div className="text-center p-12 text-zinc-500 bg-zinc-950/50 rounded-3xl border border-dashed border-zinc-800 font-medium">
              Nenhuma partida encontrada.
            </div>
          )}
          {filteredGames.map(game => {
            const preds = predictions.filter(p => p.gameId === game.id);
            const isFinished = game.status === 'finished';
            const isApi = !!game.externalId;
            const editVal = editScores[game.id] || { sA: game.scoreA ?? '', sB: game.scoreB ?? '' };

            return (
              <div key={game.id} className={`bg-zinc-950 rounded-2xl border transition-all ${
                isFinished ? 'border-zinc-700/60' : 'border-zinc-800/80'
              }`}>
                {/* Linha superior: info do jogo */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-5 pb-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <span className={`text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full border ${
                        isFinished
                          ? 'bg-zinc-800 text-zinc-400 border-zinc-700'
                          : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                      }`}>
                        {isFinished ? 'Encerrado' : 'Aberto'}
                      </span>
                      {isApi && (
                        <span className="text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full bg-sky-500/10 text-sky-400 border border-sky-500/20">
                          Copa API
                        </span>
                      )}
                      {game.matchDate && (
                        <span className="text-xs text-zinc-500 flex items-center gap-1">
                          <CalendarDays size={11}/> {formatDate(game.matchDate)}
                        </span>
                      )}
                    </div>
                    <div className="text-lg font-black text-white truncate">
                      {translateTeam(game.teamA)} <span className="text-zinc-600 font-normal">vs</span> {translateTeam(game.teamB)}
                    </div>
                    <div className="text-xs text-zinc-600 mt-0.5">{preds.length} palpite(s)</div>
                  </div>

                  {/* Score atual (se encerrado) */}
                  {isFinished && (
                    <div className="shrink-0 bg-zinc-900 border border-zinc-700/60 rounded-xl px-5 py-2 text-center">
                      <span className="text-2xl font-black text-white font-mono">
                        {game.scoreA} <span className="text-zinc-500 text-lg">×</span> {game.scoreB}
                      </span>
                    </div>
                  )}
                </div>

                {/* Linha inferior: ações */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 px-5 pb-5 pt-2 border-t border-zinc-800/60 mt-2">
                  {/* Inputs de placar */}
                  <form className="flex items-center gap-2 flex-1"
                    onSubmit={async (e) => {
                      e.preventDefault();
                      await saveResult(game.id, editVal.sA, editVal.sB);
                      setEditScores(prev => { const n = {...prev}; delete n[game.id]; return n; });
                    }}>
                    <div className="flex items-center gap-2 bg-zinc-900/80 px-3 py-2 rounded-xl border border-zinc-700/50">
                      <span className="text-[10px] text-zinc-500 font-bold uppercase">{translateTeam(game.teamA).split(' ')[0]}</span>
                      <input type="number" min="0" required value={editVal.sA}
                        onChange={e => setEditScores(prev => ({...prev, [game.id]: {...editVal, sA: e.target.value}}))}
                        className="w-12 h-10 bg-zinc-950 text-white text-center rounded-lg border border-zinc-700 focus:border-indigo-500 outline-none font-black text-xl transition-all" />
                      <span className="text-zinc-600 font-black">×</span>
                      <input type="number" min="0" required value={editVal.sB}
                        onChange={e => setEditScores(prev => ({...prev, [game.id]: {...editVal, sB: e.target.value}}))}
                        className="w-12 h-10 bg-zinc-950 text-white text-center rounded-lg border border-zinc-700 focus:border-indigo-500 outline-none font-black text-xl transition-all" />
                      <span className="text-[10px] text-zinc-500 font-bold uppercase">{translateTeam(game.teamB).split(' ')[0]}</span>
                    </div>
                    <button type="submit"
                      className="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2.5 rounded-xl font-bold text-sm transition-all shadow-[0_0_15px_rgba(99,102,241,0.3)] flex items-center gap-1.5 whitespace-nowrap">
                      <Pencil size={14}/> {isFinished ? 'Atualizar' : 'Gravar'}
                    </button>
                  </form>

                  {/* Zerar placar */}
                  {isFinished && (
                    <button onClick={() => { setConfirmId(game.id); setConfirmAction('reset'); }}
                      className="flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border border-amber-500/20 font-bold text-sm transition-all whitespace-nowrap">
                      <RotateCcw size={14}/> Zerar
                    </button>
                  )}

                  {/* Apagar jogo */}
                  <button onClick={() => { setConfirmId(game.id); setConfirmAction('delete'); }}
                    className="flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20 font-bold text-sm transition-all whitespace-nowrap">
                    <Trash2 size={14}/> Apagar
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ── Assinantes ─────────────────────────────────────────────── */}
      <div className="bg-zinc-900/50 p-6 sm:p-8 rounded-[2rem] border border-zinc-800/50 relative overflow-hidden hover:border-violet-500/20 transition-colors">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-violet-500 to-fuchsia-500 opacity-50"></div>
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 gap-4">
          <div className="flex items-center gap-4">
            <div className="bg-violet-500/10 p-3 rounded-2xl ring-1 ring-violet-500/20"><CheckCircle className="text-violet-400"/></div>
            <h3 className="text-2xl font-black text-white tracking-tight">Assinantes</h3>
          </div>
          <div className="flex gap-3">
            <span className="bg-fuchsia-500/10 text-fuchsia-400 py-1.5 px-4 rounded-full text-sm font-bold border border-fuchsia-500/20">
              ★ {plusMembers.length} Plus
            </span>
            <span className="bg-violet-500/10 text-violet-400 py-1.5 px-4 rounded-full text-sm font-bold border border-violet-500/20">
              {filteredMembers.length} total
            </span>
          </div>
        </div>
        <input type="text" placeholder="Buscar por apelido ou telefone..." value={membersSearch}
          onChange={e => setMembersSearch(e.target.value)}
          className="w-full mb-6 bg-zinc-950/80 text-zinc-100 px-4 py-3 rounded-xl border border-zinc-800 focus:border-violet-500/40 focus:ring-2 focus:ring-violet-500/10 outline-none transition-all placeholder:text-zinc-600 text-sm" />
        <div className="overflow-x-auto rounded-2xl border border-zinc-800/80 bg-zinc-950/50">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="text-zinc-400 font-semibold uppercase tracking-wider border-b border-zinc-800/80 text-xs">
              <tr>
                <th className="p-4">Apelido</th>
                <th className="p-4">Nome</th>
                <th className="p-4">Telefone</th>
                <th className="p-4">Chave PIX</th>
                <th className="p-4 text-center">Plus</th>
                <th className="p-4 text-center">Pontos</th>
                <th className="p-4 text-right">Ação</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/50">
              {filteredMembers.length === 0 ? (
                <tr><td colSpan="7" className="p-10 text-center text-zinc-500">Nenhum membro encontrado.</td></tr>
              ) : filteredMembers.map(member => (
                <tr key={member.uid} className="hover:bg-zinc-800/30 transition-colors">
                  <td className="p-4 font-bold text-zinc-200">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-lg bg-violet-500/10 border border-violet-500/20 flex items-center justify-center text-violet-400 font-black text-sm shrink-0">
                        {(member.nickname || '?').charAt(0).toUpperCase()}
                      </div>
                      {member.nickname || '—'}
                    </div>
                  </td>
                  <td className="p-4 text-zinc-300">{`${member.firstName||''} ${member.lastName||''}`.trim()||'—'}</td>
                  <td className="p-4 text-zinc-400 font-mono">{member.phone ? applyPhoneMask(member.phone) : '—'}</td>
                  <td className="p-4"><code className="bg-zinc-900 text-emerald-300 px-2 py-1 rounded-lg text-xs border border-zinc-800 select-all">{member.pixKey||'—'}</code></td>
                  <td className="p-4 text-center">
                    {member.isPlus
                      ? <span className="bg-fuchsia-500/10 text-fuchsia-400 border border-fuchsia-500/20 px-2 py-1 rounded-lg text-xs font-black">★ PLUS</span>
                      : member.plusPending
                      ? <span className="bg-amber-500/10 text-amber-400 border border-amber-500/20 px-2 py-1 rounded-lg text-xs font-bold animate-pulse">Pendente</span>
                      : <span className="text-zinc-600 text-xs">—</span>}
                  </td>
                  <td className="p-4 text-center">
                    <span className={`font-black text-lg ${(member.totalPoints||0)>0?'text-amber-400':'text-zinc-600'}`}>{member.totalPoints||0}</span>
                  </td>
                  <td className="p-4 text-right">
                    {member.isPlus
                      ? <button onClick={() => revokePlus(member.uid)} className="text-rose-400 hover:text-rose-300 text-xs font-bold hover:underline">Revogar</button>
                      : <button onClick={() => approvePlus(member.uid)} className="bg-fuchsia-500/10 hover:bg-fuchsia-500 text-fuchsia-400 hover:text-white ring-1 ring-fuchsia-500/30 font-bold px-4 py-1.5 rounded-xl transition-all text-xs">Dar Plus</button>
                    }
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

const GamesList = ({ games, currentUser, userProfile, predictions, plusConfig, showToast }) => {
  const [predicting, setPredicting] = useState(null);
  const [pred, setPred]             = useState({ sA: '', sB: '' });
  const [showPlusFlow, setShowPlusFlow] = useState(false);
  const [requestingPlus, setRequestingPlus] = useState(false);
  const [showAllConfirm, setShowAllConfirm] = useState(false); // confirmação global

  const isPlus    = userProfile?.isPlus === true;
  const isPending = userProfile?.plusPending === true;

  // Relogio que atualiza a cada 30 s: assim o botao de palpite fecha sozinho quando o prazo vence
  const [agora, setAgora] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setAgora(Date.now()), 30000);
    return () => clearInterval(t);
  }, []);

  // Plus: prazo = matchDate - 1 minuto | Outros: prazo = deadline manual
  const canBet = (game) => {
    if (isPlus && game.matchDate) {
      return new Date(game.matchDate).getTime() - 60000 > agora;
    }
    return new Date(game.deadline).getTime() > agora;
  };

  const openGames = games.filter(g => g.status === 'open' && canBet(g));

  // Todos os jogos abertos já têm palpite?
  const allFilled = openGames.length > 0 && openGames.every(g =>
    predictions.some(p => p.userId === currentUser.uid && p.gameId === g.id)
  );

  const handleOpenPred = (game) => {
    const existing = predictions.find(p => p.userId === currentUser.uid && p.gameId === game.id);
    // Se já há palpite confirmado, bloqueia edição
    if (existing) {
      showToast('Este palpite já foi confirmado e não pode ser alterado. 🔒', 'error');
      return;
    }
    setPredicting(game.id);
    setPred({ sA: '', sB: '' });
  };

  const handleSavePred = async (game) => {
    if (pred.sA === '' || pred.sB === '') return showToast('Preencha o placar do seu palpite.', 'error');
    const existing = predictions.find(p => p.userId === currentUser.uid && p.gameId === game.id);
    // Palpite já confirmado — não permite alteração
    if (existing) {
      showToast('Palpite já confirmado e bloqueado. Não é possível alterar! 🔒', 'error');
      setPredicting(null);
      return;
    }
    try {
      // Cria novo palpite (primeira e única vez)
      await addDoc(getCollectionPath('predictions'), {
        userId: currentUser.uid,
        gameId: game.id,
        predictedScoreA: parseInt(pred.sA),
        predictedScoreB: parseInt(pred.sB),
        status: 'active',
        pointsEarned: 0,
        createdAt: new Date().toISOString()
      });
      showToast('Palpite confirmado e bloqueado! 🔒🎯');
      setPredicting(null);
      setPred({ sA: '', sB: '' });
    } catch { showToast('Erro ao registrar palpite. Tente novamente.', 'error'); }
  };

  const handleRequestPlus = async () => {
    setRequestingPlus(true);
    try {
      await updateDoc(getDocPath('userProfiles', currentUser.uid), { plusPending: true });
      showToast('Solicitação enviada! Aguarde a confirmação do administrador.');
      setShowPlusFlow(false);
    } catch { showToast('Erro ao solicitar. Tente novamente.', 'error'); }
    setRequestingPlus(false);
  };

  return (
    <div className="space-y-8 animate-slide-up-fade">
      <div className="flex items-center justify-between pb-6 border-b border-zinc-800/80">
        <div className="flex items-center gap-4">
          <div className="bg-emerald-500/10 p-3 rounded-2xl ring-1 ring-emerald-500/20">
            <Flame className="text-emerald-400 w-6 h-6" />
          </div>
          <h2 className="text-3xl font-black text-white tracking-tight">Em Alta</h2>
        </div>
        {openGames.length > 0 && (
          <span className="bg-emerald-500/10 text-emerald-400 px-4 py-2 rounded-full text-sm font-bold flex items-center gap-2">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            {openGames.length} Disponíveis
          </span>
        )}
      </div>

      {/* Banner Seja Plus — só para não-Plus */}
      {!isPlus && !isPending && (
        <div className="bg-gradient-to-r from-fuchsia-950/50 to-purple-950/50 border border-fuchsia-500/30 rounded-[2rem] p-6 flex flex-col sm:flex-row items-center justify-between gap-4 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-fuchsia-500/5 to-purple-500/5"></div>
          <div className="relative z-10">
            <div className="flex items-center gap-2 mb-1">
              <Star size={16} className="text-fuchsia-400" />
              <span className="text-fuchsia-400 font-black uppercase tracking-widest text-xs">Assinante Plus</span>
            </div>
            <p className="text-white font-black text-lg">Palpite grátis em todos os jogos!</p>
            <p className="text-zinc-400 text-sm mt-1">
              Assine por <strong className="text-fuchsia-300">R$ {plusConfig?.price || '—'}</strong> e dê palpites ilimitados nos jogos.
            </p>
          </div>
          <button onClick={() => setShowPlusFlow(true)} className="relative z-10 shrink-0 bg-fuchsia-500 hover:bg-fuchsia-400 text-white font-black px-6 py-3 rounded-2xl transition-all shadow-[0_0_20px_rgba(192,38,211,0.3)] flex items-center gap-2">
            <Star size={18}/> Quero ser Plus
          </button>
        </div>
      )}

      {/* Modal Fluxo Plus */}
      {showPlusFlow && (
        <Portal>
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/80 backdrop-blur-sm animate-slide-up-fade">
            <div className="bg-zinc-900 border border-fuchsia-500/30 rounded-[2rem] p-8 max-w-md w-full shadow-2xl relative">
              <button onClick={() => setShowPlusFlow(false)} className="absolute top-4 right-4 text-zinc-500 hover:text-white"><X size={20}/></button>
              <div className="text-center mb-6">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-fuchsia-500/10 rounded-2xl border border-fuchsia-500/20 mb-4">
                  <Star size={32} className="text-fuchsia-400"/>
                </div>
                <h3 className="text-2xl font-black text-white">Assinar Plus</h3>
                <p className="text-zinc-400 text-sm mt-2">
                  {plusConfig ? 'Faça o PIX abaixo e clique em "Já Paguei".' : 'Palpites ilimitados em todos os jogos do bolão!'}
                </p>
              </div>

              {plusConfig ? (
                <>
                  <div className="bg-zinc-950 p-5 rounded-2xl border border-zinc-800 mb-6 text-center">
                    <p className="text-zinc-400 text-sm mb-1">Valor da Assinatura</p>
                    <p className="text-fuchsia-400 font-black text-3xl mb-4">R$ {plusConfig.price}</p>
                    <p className="text-zinc-400 text-xs mb-2 uppercase tracking-widest font-bold">Chave PIX para pagamento</p>
                    <code className="bg-zinc-900 text-emerald-300 px-4 py-2 rounded-xl block font-mono text-sm border border-zinc-800 select-all tracking-wider">
                      {plusConfig.pixKey}
                    </code>
                    <p className="text-zinc-500 text-xs mt-3">Após pagar, clique no botão abaixo. O administrador irá confirmar e liberar seu acesso.</p>
                  </div>
                  <button onClick={handleRequestPlus} disabled={requestingPlus}
                    className="w-full bg-fuchsia-500 hover:bg-fuchsia-400 text-white font-black py-4 rounded-2xl transition-all shadow-[0_0_20px_rgba(192,38,211,0.3)] disabled:opacity-50">
                    {requestingPlus ? 'Enviando...' : '✓ Já Paguei — Solicitar Aprovação'}
                  </button>
                </>
              ) : (
                <div className="bg-zinc-950 p-6 rounded-2xl border border-zinc-800 mb-6 text-center">
                  <div className="text-4xl mb-3">⏳</div>
                  <p className="text-zinc-300 font-bold">Informações de pagamento</p>
                  <p className="text-zinc-500 text-sm mt-2">O administrador ainda não configurou o preço e a chave PIX. Entre em contato para mais informações.</p>
                </div>
              )}
            </div>
          </div>
        </Portal>
      )}

      {/* Banner pendente */}
      {isPending && !isPlus && (
        <div className="bg-amber-950/30 border border-amber-500/30 rounded-2xl p-4 flex items-center gap-3 text-amber-400">
          <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse shrink-0"></span>
          <p className="text-sm font-bold">Sua solicitação Plus está sendo analisada. O administrador aprovará em breve!</p>
        </div>
      )}

      {openGames.length === 0 ? (
        <div className="bg-zinc-900/40 p-16 rounded-[2rem] text-center border border-zinc-800/50 flex flex-col items-center">
          <Ban className="text-zinc-700 w-20 h-20 mb-6" />
          <h3 className="text-2xl font-black text-zinc-300">Nada rolando agora</h3>
          <p className="text-zinc-500 mt-2 font-medium">Os administradores estão preparando as próximas partidas.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          {openGames.map((game, idx) => {
            // Para Plus, prazo real = matchDate - 1min; para outros = deadline
            const effectiveDeadline = (isPlus && game.matchDate)
              ? new Date(new Date(game.matchDate).getTime() - 60000)
              : new Date(game.deadline);
            const msLeft   = effectiveDeadline - new Date();
            const isUrgent = msLeft > 0 && msLeft < 2 * 60 * 60 * 1000;
            const myPred   = predictions.find(p => p.userId === currentUser.uid && p.gameId === game.id);

            return (
              <div key={game.id} className="bg-zinc-900/60 backdrop-blur-xl rounded-[2rem] overflow-hidden border border-zinc-800/80 shadow-2xl transition-all duration-300 hover:border-zinc-700 hover:-translate-y-1 flex flex-col group animate-fade-in-up" style={{ animationDelay: `${idx * 100}ms` }}>

                {/* Header card */}
                <div className="bg-zinc-950/80 p-5 border-b border-zinc-800/80 flex justify-between items-center relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 blur-[50px] group-hover:bg-emerald-500/20 transition-colors"></div>
                  <div className="flex flex-col relative z-10">
                    {game.group ? (
                      <>
                        <span className="text-[10px] text-sky-400 uppercase font-bold tracking-widest mb-1 flex items-center gap-1.5">🌍 {game.group}</span>
                        <span className="text-zinc-500 text-xs font-medium">Copa do Mundo 2026</span>
                      </>
                    ) : game.prize ? (
                      <>
                        <span className="text-[10px] text-zinc-400 uppercase font-bold tracking-widest mb-1 flex items-center gap-1.5"><Sparkles size={12} className="text-emerald-400"/> Premiação</span>
                        <span className="text-emerald-400 font-black text-xl">R$ {parseFloat(game.prize).toFixed(2)}</span>
                      </>
                    ) : (
                      <span className="text-[10px] text-zinc-500 uppercase font-bold tracking-widest flex items-center gap-1.5"><Sparkles size={12}/> Bolão</span>
                    )}
                  </div>
                  <div className="text-right flex flex-col items-end relative z-10">
                    <span className="text-[10px] text-zinc-400 uppercase font-bold tracking-widest mb-1">
                      {isPlus && game.matchDate ? '⭐ Plus — Encerra' : 'Encerra às'}
                    </span>
                    <span className={`flex items-center gap-1.5 text-sm font-medium px-3 py-1.5 rounded-lg border transition-colors ${
                      isUrgent ? 'bg-rose-950/60 border-rose-500/40 text-rose-400 animate-pulse' : 'bg-zinc-900 border-zinc-800 text-zinc-200'
                    }`}>
                      <Clock size={14} className={isUrgent ? 'text-rose-400' : 'text-amber-500'}/>
                      {formatDate(effectiveDeadline.toISOString()).split(' às ')[1]}
                      {isUrgent && <span className="text-[10px] font-black uppercase ml-1">URGENTE</span>}
                    </span>
                  </div>
                </div>

                {/* Confronto */}
                <div className="p-8 flex-1 flex flex-col justify-center relative">
                  <div className="flex justify-between items-center gap-4 mb-4">
                    <div className="text-xl font-black text-white text-center w-full break-words leading-tight">{translateTeam(game.teamA)}</div>
                    <div className="flex flex-col items-center justify-center shrink-0">
                      <span className="text-xs font-black text-zinc-600 mb-1">VS</span>
                      <div className="w-px h-8 bg-gradient-to-b from-transparent via-zinc-700 to-transparent"></div>
                    </div>
                    <div className="text-xl font-black text-white text-center w-full break-words leading-tight">{translateTeam(game.teamB)}</div>
                  </div>
                  {game.matchDate && (
                    <p className="text-center text-[11px] text-zinc-500 font-medium mb-4 flex items-center justify-center gap-1.5">
                      <CalendarDays size={12}/> {formatDate(game.matchDate)}
                    </p>
                  )}

                  {/* Já palpitou — BLOQUEADO */}
                  {myPred ? (
                    <div className="bg-zinc-950/80 border border-zinc-700/60 rounded-2xl p-4 text-center relative overflow-hidden">
                      {/* Faixa decorativa top */}
                      <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-emerald-500/60 via-teal-500/60 to-emerald-500/60"></div>
                      {/* Badge de bloqueio */}
                      <div className="flex items-center justify-center gap-1.5 mb-2">
                        <span className="text-[10px] text-emerald-400 font-black uppercase tracking-widest">✓ Palpite Confirmado</span>
                        <span className="bg-zinc-800 text-zinc-400 px-1.5 py-0.5 rounded-md text-[9px] font-black tracking-wider flex items-center gap-1 border border-zinc-700">
                          🔒 BLOQUEADO
                        </span>
                      </div>
                      <p className="font-mono font-black text-emerald-300 text-2xl">{myPred.predictedScoreA} x {myPred.predictedScoreB}</p>
                      <p className="text-zinc-600 text-[10px] mt-2 font-medium">Não é possível alterar após a confirmação</p>
                    </div>
                  ) : predicting === game.id ? null : isPlus ? (
                    /* Botão palpitar — só Plus */
                    <button onClick={() => handleOpenPred(game)} className="w-full mt-auto bg-zinc-950 border border-zinc-800 hover:border-emerald-500/50 hover:bg-emerald-500/10 text-emerald-400 font-black text-lg py-5 rounded-2xl transition-all flex justify-center items-center gap-3">
                      Dar Palpite <PlusCircle size={22}/>
                    </button>
                  ) : (
                    /* Bloqueado — não é Plus */
                    <button onClick={() => setShowPlusFlow(true)} className="w-full mt-auto bg-fuchsia-950/30 border border-fuchsia-500/20 hover:border-fuchsia-500/50 text-fuchsia-400 font-black text-sm py-4 rounded-2xl transition-all flex justify-center items-center gap-2">
                      <Star size={16}/> Seja Plus para palpitar
                    </button>
                  )}

                  {/* Formulário inline de palpite — apenas para novos palpites */}
                  {predicting === game.id && !myPred && (
                    <div className="bg-zinc-950 p-6 rounded-2xl border border-emerald-500/30 shadow-[0_0_30px_rgba(16,185,129,0.1)] animate-slide-up-fade">
                      <p className="text-center text-xs text-zinc-400 mb-1 font-bold uppercase tracking-widest">
                        Defina seu Palpite
                      </p>
                      <p className="text-center text-[10px] text-amber-500/80 mb-4 font-medium flex items-center justify-center gap-1">
                        🔒 Não poderá ser alterado após confirmar
                      </p>
                      <div className="flex justify-center items-center gap-4 mb-5">
                        <input type="number" min="0" placeholder="0" value={pred.sA}
                          onChange={e => setPred({...pred, sA: Math.max(0, parseInt(e.target.value)||0)})}
                          className="w-20 h-20 text-4xl text-center font-black bg-zinc-900 text-emerald-400 rounded-2xl outline-none border border-zinc-700 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/20 transition-all shadow-inner" />
                        <span className="text-zinc-600 font-black text-xl">X</span>
                        <input type="number" min="0" placeholder="0" value={pred.sB}
                          onChange={e => setPred({...pred, sB: Math.max(0, parseInt(e.target.value)||0)})}
                          className="w-20 h-20 text-4xl text-center font-black bg-zinc-900 text-emerald-400 rounded-2xl outline-none border border-zinc-700 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/20 transition-all shadow-inner" />
                      </div>
                      <div className="flex gap-3">
                        <button onClick={() => handleSavePred(game)} className="flex-1 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-black py-4 rounded-xl transition-all shadow-[0_0_20px_rgba(16,185,129,0.3)]">
                          🔒 Confirmar e Bloquear
                        </button>
                        <button onClick={() => setPredicting(null)} className="bg-zinc-800 hover:bg-zinc-700 text-zinc-300 px-5 py-4 rounded-xl transition-colors font-bold">
                          Cancelar
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Banner: todos os palpites preenchidos */}
      {allFilled && !showAllConfirm && (
        <div className="fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-2rem)] max-w-md animate-slide-up-fade">
          <div className="bg-emerald-500 rounded-2xl p-4 shadow-[0_0_40px_rgba(16,185,129,0.5)] flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <CheckCircle size={22} className="text-zinc-950 shrink-0"/>
              <div>
                <p className="font-black text-zinc-950 text-sm leading-tight">Todos os palpites preenchidos!</p>
                <p className="text-zinc-800 text-xs">Toque para ver o resumo completo.</p>
              </div>
            </div>
            <button
              onClick={() => setShowAllConfirm(true)}
              className="bg-zinc-950 text-emerald-400 font-black px-4 py-2 rounded-xl text-sm shrink-0 hover:bg-zinc-900 transition-colors"
            >
              Ver resumo
            </button>
          </div>
        </div>
      )}

      {/* Modal de confirmação geral — só aparece quando todos estão preenchidos */}
      {showAllConfirm && (
        <Portal>
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/80 backdrop-blur-sm animate-slide-up-fade">
            <div className="bg-zinc-900 border border-emerald-500/30 rounded-[2rem] p-6 max-w-md w-full shadow-2xl relative max-h-[85vh] flex flex-col">
              <button onClick={() => setShowAllConfirm(false)} className="absolute top-4 right-4 text-zinc-500 hover:text-white"><X size={20}/></button>
              <div className="text-center mb-5">
                <div className="inline-flex items-center justify-center w-14 h-14 bg-emerald-500/10 rounded-2xl border border-emerald-500/20 mb-3">
                  <CheckCircle size={28} className="text-emerald-400"/>
                </div>
                <h3 className="text-xl font-black text-white">Resumo dos Palpites</h3>
                <p className="text-zinc-500 text-xs mt-1 flex items-center justify-center gap-1">🔒 Palpites confirmados e bloqueados — boa sorte!</p>
              </div>
              <div className="overflow-y-auto space-y-2 flex-1 pr-1">
                {openGames.map(game => {
                  const myPred = predictions.find(p => p.userId === currentUser.uid && p.gameId === game.id);
                  return (
                    <div key={game.id} className="bg-zinc-950 rounded-2xl p-4 flex items-center justify-between border border-zinc-800">
                      <div className="text-sm text-zinc-300 font-bold leading-tight">
                        <span className="text-white">{translateTeam(game.teamA)}</span>
                        <span className="text-zinc-600 mx-2">x</span>
                        <span className="text-white">{translateTeam(game.teamB)}</span>
                      </div>
                      {myPred
                        ? <span className="font-mono font-black text-emerald-400 text-lg shrink-0">{myPred.predictedScoreA} x {myPred.predictedScoreB}</span>
                        : <span className="text-zinc-600 text-xs">sem palpite</span>
                      }
                    </div>
                  );
                })}
              </div>
              <button
                onClick={() => setShowAllConfirm(false)}
                className="mt-5 w-full bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-black py-3.5 rounded-2xl transition-all"
              >
                🔒 Entendido — Boa sorte! 🏆
              </button>
            </div>
          </div>
        </Portal>
      )}
    </div>
  );
};

const MyBets = ({ predictions, games, currentUser }) => {
  const myPreds = predictions.filter(p => p.userId === currentUser.uid).sort((a,b) => new Date(b.createdAt) - new Date(a.createdAt));

  return (
    <div className="space-y-8 animate-slide-up-fade">
      <div className="flex items-center gap-4 pb-6 border-b border-zinc-800/80">
        <div className="bg-blue-500/10 p-3 rounded-2xl ring-1 ring-blue-500/20">
          <CheckCircle className="text-blue-400 w-6 h-6" />
        </div>
        <h2 className="text-3xl font-black text-white tracking-tight">Meus Palpites</h2>
      </div>

      {myPreds.length === 0 ? (
        <div className="text-zinc-500 bg-zinc-900/40 p-12 rounded-[2rem] border border-dashed border-zinc-800 text-center flex flex-col items-center">
           <Trophy className="text-zinc-700 w-16 h-16 mb-4"/>
           <p className="font-bold text-xl text-zinc-300">Você ainda não entrou no jogo.</p>
           <p className="text-sm mt-2 font-medium">Vá até "Em Alta" e garanta sua cota!</p>
        </div>
      ) : (
        <div className="grid gap-5">
          {myPreds.map((pred, idx) => {
            const game = games.find(g => g.id === pred.gameId);
            if(!game) return null;
            
            return (
              <div key={pred.id} className="bg-zinc-900/60 backdrop-blur-md p-6 rounded-2xl border border-zinc-800/80 flex flex-col lg:flex-row justify-between items-center gap-8 shadow-xl relative overflow-hidden group hover:border-zinc-700 transition-all animate-fade-in-up" style={{animationDelay: `${idx * 50}ms`}}>
                
                {/* Glow Indicator lateral */}
                <div className={`absolute left-0 top-0 bottom-0 w-1.5 shadow-[0_0_15px_currentColor] ${
                  game.status === 'finished' ? 'bg-blue-500 text-blue-500' : 'bg-emerald-500 text-emerald-500'
                }`}></div>

                <div className="flex-1 w-full pl-6">
                  <div className="text-zinc-500 text-[10px] font-bold uppercase tracking-widest mb-3 flex items-center gap-2">
                    <CalendarDays size={14}/> {formatDate(game.matchDate)}
                  </div>
                  <div className="flex items-center justify-between lg:justify-start gap-6">
                    <div className="text-white font-black text-xl text-right w-28 truncate">{translateTeam(game.teamA)}</div>
                    <div className="bg-zinc-950 px-5 py-3 rounded-xl font-mono font-black text-2xl text-emerald-400 border border-zinc-800 shadow-inner">
                      {pred.predictedScoreA} <span className="text-zinc-600 font-sans mx-2 text-lg">x</span> {pred.predictedScoreB}
                    </div>
                    <div className="text-white font-black text-xl text-left w-28 truncate">{translateTeam(game.teamB)}</div>
                  </div>
                </div>
                
                <div className="w-full lg:w-auto flex flex-row lg:flex-col items-center lg:items-end justify-between lg:justify-center gap-4 bg-zinc-950/50 lg:bg-transparent p-5 lg:p-0 rounded-xl">
                  {/* Status Badge Elegante */}
                  <div>
                    {pred.status === 'pending_payment' && (
                      <span className="bg-amber-500/10 text-amber-400 border border-amber-500/20 px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 whitespace-nowrap shadow-[0_0_15px_rgba(245,158,11,0.1)]">
                        <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse"></span> Aguardando PIX
                      </span>
                    )}
                    {pred.status === 'approved' && game.status === 'open' && (
                      <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 whitespace-nowrap shadow-[0_0_15px_rgba(16,185,129,0.1)]">
                        <ShieldCheck size={16}/> Cota Ativa
                      </span>
                    )}
                  </div>

                  {/* Resultados */}
                  {game.status === 'finished' && (
                    <div className="text-right bg-zinc-950 p-4 rounded-2xl border border-zinc-800 min-w-[160px] relative overflow-hidden">
                      {pred.pointsEarned === 3 && <div className="absolute inset-0 bg-emerald-500/10 animate-pulse-slow"></div>}
                      <div className="text-[10px] text-zinc-500 uppercase font-bold mb-2 tracking-widest relative z-10">Placar Final</div>
                      <div className="text-sm font-mono text-zinc-300 mb-3 relative z-10">{game.scoreA} x {game.scoreB}</div>
                      <div className={`font-black text-2xl flex items-center justify-end gap-1.5 relative z-10 ${
                        pred.pointsEarned === 3 ? 'text-emerald-400 drop-shadow-[0_0_15px_rgba(52,211,153,0.6)]' : 
                        pred.pointsEarned === 1 ? 'text-blue-400' : 'text-zinc-600'
                      }`}>
                        {pred.pointsEarned > 0 ? '+' : ''}{pred.pointsEarned} <span className="text-sm font-bold uppercase tracking-wider ml-1">Pts</span>
                        {pred.pointsEarned === 3 && <Medal size={24} className="text-emerald-400" />}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

const Ranking = ({ userProfiles }) => {
  const rankedUsers = [...userProfiles].filter(u => !u.isAdmin).sort((a, b) => (b.totalPoints || 0) - (a.totalPoints || 0));

  return (
    <div className="space-y-8 animate-slide-up-fade">
      <div className="flex items-center gap-4 pb-6 border-b border-zinc-800/80">
        <div className="bg-amber-500/10 p-3 rounded-2xl ring-1 ring-amber-500/20">
          <Trophy className="text-amber-400 w-6 h-6" />
        </div>
        <h2 className="text-3xl font-black text-white tracking-tight">Ranking Global</h2>
      </div>

      {/* Regras Card Redesenhado */}
      <div className="bg-zinc-900/40 backdrop-blur-sm p-6 rounded-2xl border border-zinc-800/80 flex flex-col md:flex-row gap-8 items-start md:items-center relative overflow-hidden">
        <div className="absolute top-0 right-0 w-40 h-40 bg-indigo-500/5 blur-[60px] rounded-full"></div>
        <div className="flex-1 space-y-4 relative z-10">
          <h4 className="text-zinc-200 font-bold flex items-center gap-2 text-lg"><Settings size={18} className="text-indigo-400"/> Sistema de Pontuação</h4>
          <ul className="text-sm text-zinc-400 space-y-3 font-medium">
             <li className="flex items-center gap-3 bg-zinc-950/50 p-2.5 rounded-xl border border-zinc-800/50">
               <span className="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20 text-emerald-400 font-black">+3</span>
               <span><strong>Na Mosca:</strong> Acertou o placar exato (ex: apostou 2x1, deu 2x1)</span>
             </li>
             <li className="flex items-center gap-3 bg-zinc-950/50 p-2.5 rounded-xl border border-zinc-800/50">
               <span className="w-8 h-8 rounded-lg bg-blue-500/10 flex items-center justify-center border border-blue-500/20 text-blue-400 font-black">+1</span>
               <span><strong>Na Trave:</strong> Acertou o vencedor ou empate, mas errou placar</span>
             </li>
          </ul>
        </div>
      </div>

      {/* Leaderboard Elite */}
      <div className="bg-zinc-900/60 backdrop-blur-xl rounded-[2rem] overflow-hidden border border-zinc-800/80 shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-white whitespace-nowrap">
            <thead className="bg-zinc-950/80 border-b border-zinc-800 text-xs uppercase tracking-widest font-bold text-zinc-500">
              <tr>
                <th className="p-6 w-20 text-center">Pos</th>
                <th className="p-6">Pro Player</th>
                <th className="p-6 text-right">Score</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/50">
              {rankedUsers.map((user, index) => {
                const pts = user.totalPoints || 0;
                const isTop1 = index === 0 && pts > 0;
                const isTop2 = index === 1 && pts > 0;
                const isTop3 = index === 2 && pts > 0;
                
                return (
                  <tr key={user.uid} className={`transition-colors duration-300 hover:bg-zinc-800/50 ${isTop1 ? 'bg-gradient-to-r from-amber-500/5 to-transparent' : ''}`}>
                    <td className="p-6 text-center font-black">
                      {isTop1 ? <Trophy className="inline text-amber-400 drop-shadow-[0_0_10px_rgba(251,191,36,0.8)]" size={28}/> : 
                       isTop2 ? <Trophy className="inline text-zinc-300 drop-shadow-[0_0_10px_rgba(212,212,216,0.6)]" size={24}/> : 
                       isTop3 ? <Trophy className="inline text-amber-700 drop-shadow-[0_0_10px_rgba(180,83,9,0.6)]" size={24}/> : 
                       <span className="text-zinc-600 text-lg">{index + 1}º</span>}
                    </td>
                    <td className="p-6 font-bold flex items-center gap-4">
                      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-xl shadow-inner font-black ${
                        isTop1 ? 'bg-gradient-to-br from-amber-300 to-amber-600 text-amber-950 ring-2 ring-amber-400/50 shadow-[0_0_15px_rgba(251,191,36,0.3)]' :
                        isTop2 ? 'bg-gradient-to-br from-zinc-200 to-zinc-400 text-zinc-900 ring-2 ring-zinc-300/50' :
                        isTop3 ? 'bg-gradient-to-br from-amber-700 to-amber-900 text-amber-100 ring-2 ring-amber-700/50' :
                        'bg-zinc-800 text-zinc-400 border border-zinc-700'
                      }`}>
                        {user.nickname ? user.nickname.charAt(0).toUpperCase() : '?'}
                      </div>
                      <div className="flex flex-col">
                        <span className={`text-lg tracking-tight ${isTop1 ? 'text-amber-400 font-black' : 'text-zinc-200'}`}>{user.nickname || 'Anônimo'}</span>
                        {user.isAdmin && <span className="text-[9px] bg-indigo-500/20 text-indigo-400 px-2 py-0.5 rounded border border-indigo-500/30 w-max mt-1 uppercase tracking-widest font-bold">Admin</span>}
                      </div>
                    </td>
                    <td className="p-6 text-right">
                      {pts > 0 ? (
                        <div className={`inline-flex items-center justify-center px-6 py-3 rounded-2xl font-black text-2xl shadow-inner ${
                          isTop1 ? 'bg-amber-950 border border-amber-500/50 text-amber-400' :
                          'bg-zinc-950 border border-zinc-800 text-emerald-400'
                        }`}>
                          {pts}
                        </div>
                      ) : (
                        <span className="text-xs text-zinc-600 font-bold uppercase tracking-widest bg-zinc-900 border border-zinc-800 px-3 py-2 rounded-xl">
                          Sem pontos
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

// ─── Aba: Resultados dos Jogos Passados ──────────────────────────────────────
const ResultsHistory = ({ games, predictions, currentUser }) => {
  const finishedGames = [...games]
    .filter(g => g.status === 'finished')
    .sort((a, b) => new Date(b.deadline) - new Date(a.deadline));

  return (
    <div className="space-y-8 animate-slide-up-fade">
      <div className="flex items-center gap-4 pb-6 border-b border-zinc-800/80">
        <div className="bg-indigo-500/10 p-3 rounded-2xl ring-1 ring-indigo-500/20">
          <History className="text-indigo-400 w-6 h-6" />
        </div>
        <h2 className="text-3xl font-black text-white tracking-tight">Resultados</h2>
      </div>

      {finishedGames.length === 0 ? (
        <div className="bg-zinc-900/40 p-16 rounded-[2rem] text-center border border-zinc-800/50 flex flex-col items-center">
          <History className="text-zinc-700 w-20 h-20 mb-6" />
          <h3 className="text-2xl font-black text-zinc-300">Nenhum resultado ainda</h3>
          <p className="text-zinc-500 mt-2 font-medium">Os resultados aparecerão aqui após os jogos serem encerrados.</p>
        </div>
      ) : (
        <div className="grid gap-5">
          {finishedGames.map((game, idx) => {
            const myPreds = predictions.filter(
              p => p.gameId === game.id && p.userId === currentUser.uid && p.status === 'approved'
            );
            const totalPts   = myPreds.reduce((s, p) => s + (p.pointsEarned || 0), 0);
            const hasPred    = myPreds.length > 0;
            const teamAWon   = game.scoreA > game.scoreB;
            const teamBWon   = game.scoreB > game.scoreA;
            const draw       = game.scoreA === game.scoreB;

            return (
              <div key={game.id} className="bg-zinc-900/60 backdrop-blur-xl rounded-[2rem] overflow-hidden border border-zinc-800/80 shadow-xl animate-fade-in-up relative" style={{ animationDelay: `${idx * 60}ms` }}>
                {/* Barra de status colorida */}
                <div className={`h-1 w-full ${hasPred && totalPts === 3 ? 'bg-gradient-to-r from-emerald-400 to-teal-400' : hasPred && totalPts > 0 ? 'bg-gradient-to-r from-blue-400 to-indigo-400' : 'bg-zinc-800'}`} />

                <div className="p-6 flex flex-col lg:flex-row items-center gap-6">
                  {/* Placar */}
                  <div className="flex-1 w-full">
                    <div className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold mb-4 flex items-center gap-2">
                      <CalendarDays size={13}/> {game.matchDate ? formatDate(game.matchDate) : formatDate(game.deadline)}
                    </div>
                    <div className="flex items-center justify-center lg:justify-start gap-4">
                      <div className={`text-xl font-black text-right flex-1 ${teamAWon ? 'text-white' : 'text-zinc-500'}`}>{translateTeam(game.teamA)}</div>
                      <div className="bg-zinc-950 px-6 py-3 rounded-2xl border border-zinc-700 shadow-inner flex items-center gap-3">
                        <span className={`font-black text-3xl font-mono ${teamAWon ? 'text-emerald-400' : 'text-zinc-300'}`}>{game.scoreA}</span>
                        <span className="text-zinc-600 font-black">x</span>
                        <span className={`font-black text-3xl font-mono ${teamBWon ? 'text-emerald-400' : 'text-zinc-300'}`}>{game.scoreB}</span>
                      </div>
                      <div className={`text-xl font-black text-left flex-1 ${teamBWon ? 'text-white' : 'text-zinc-500'}`}>{translateTeam(game.teamB)}</div>
                    </div>
                    {draw && <p className="text-center text-xs text-zinc-500 font-bold uppercase tracking-widest mt-2">Empate</p>}
                  </div>

                  {/* Resultado do usuário */}
                  <div className="shrink-0 w-full lg:w-auto">
                    {!hasPred ? (
                      <div className="bg-zinc-900/80 px-5 py-4 rounded-2xl border border-zinc-800 text-center">
                        <p className="text-zinc-600 text-xs font-bold uppercase tracking-widest">Sem palpite</p>
                      </div>
                    ) : (
                      <div className={`px-5 py-4 rounded-2xl border text-center min-w-[160px] relative overflow-hidden ${
                        totalPts === 3 ? 'bg-emerald-950/40 border-emerald-500/30' :
                        totalPts > 0   ? 'bg-blue-950/40 border-blue-500/30' :
                        'bg-zinc-900/80 border-zinc-800'
                      }`}>
                        {totalPts === 3 && <div className="absolute inset-0 bg-emerald-500/5 animate-pulse-slow" />}
                        <p className="text-zinc-500 text-[10px] font-bold uppercase tracking-widest mb-2 relative z-10">
                          {myPreds.length > 1 ? `${myPreds.length} cotas` : 'Seu palpite'}
                        </p>
                        <div className="flex flex-col gap-1 mb-2 relative z-10">
                          {myPreds.map((p, i) => (
                            <span key={i} className="font-mono font-black text-zinc-300 text-sm">
                              {p.predictedScoreA} x {p.predictedScoreB}
                              {p.pointsEarned > 0 && <span className={`ml-2 text-xs ${p.pointsEarned === 3 ? 'text-emerald-400' : 'text-blue-400'}`}>+{p.pointsEarned}pts</span>}
                            </span>
                          ))}
                        </div>
                        <div className={`font-black text-2xl relative z-10 ${
                          totalPts === 3 ? 'text-emerald-400 drop-shadow-[0_0_15px_rgba(52,211,153,0.6)]' :
                          totalPts > 0   ? 'text-blue-400' : 'text-zinc-600'
                        }`}>
                          {totalPts > 0 ? `+${totalPts}` : '0'} <span className="text-sm font-bold">pts</span>
                          {totalPts === 3 && <Medal size={20} className="inline ml-1 text-emerald-400" />}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

// ─── Aba: Histórico de Compra de Cotas ───────────────────────────────────────
const CotasHistory = ({ predictions, games, currentUser }) => {
  const myAll = [...predictions]
    .filter(p => p.userId === currentUser.uid)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  const stLabel = (pred, game) => {
    if (game?.status === 'finished') return { label: 'Encerrado', color: 'blue'    };
    return                                  { label: 'Ativo',     color: 'emerald' };
  };

  return (
    <div className="space-y-8 animate-slide-up-fade">
      <div className="flex items-center gap-4 pb-6 border-b border-zinc-800/80">
        <div className="bg-teal-500/10 p-3 rounded-2xl ring-1 ring-teal-500/20">
          <ScrollText className="text-teal-400 w-6 h-6" />
        </div>
        <h2 className="text-3xl font-black text-white tracking-tight">Minhas Cotas</h2>
      </div>

      {/* Cards de resumo */}
      {myAll.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          {[
            { label: 'Total de Palpites', value: myAll.length,                                                     color: 'zinc'    },
            { label: 'Em Aberto',         value: myAll.filter(p => { const g = games.find(x => x.id === p.gameId); return g?.status === 'open'; }).length, color: 'emerald' },
            { label: 'Encerrados',        value: myAll.filter(p => { const g = games.find(x => x.id === p.gameId); return g?.status === 'finished'; }).length, color: 'blue' },
          ].map(({ label, value, color }) => (
            <div key={label} className="bg-zinc-900/60 p-4 rounded-2xl border border-zinc-800/80 text-center">
              <p className={`font-black text-3xl ${color === 'amber' ? 'text-amber-400' : color === 'emerald' ? 'text-emerald-400' : 'text-zinc-200'}`}>{value}</p>
              <p className="text-zinc-500 text-xs font-bold uppercase tracking-widest mt-1">{label}</p>
            </div>
          ))}
        </div>
      )}

      {myAll.length === 0 ? (
        <div className="bg-zinc-900/40 p-16 rounded-[2rem] text-center border border-zinc-800/50 flex flex-col items-center">
          <ScrollText className="text-zinc-700 w-20 h-20 mb-6" />
          <h3 className="text-2xl font-black text-zinc-300">Nenhuma cota comprada</h3>
          <p className="text-zinc-500 mt-2 font-medium">Vá até "Jogos" e garanta suas cotas!</p>
        </div>
      ) : (
        <div className="bg-zinc-900/60 backdrop-blur-xl rounded-[2rem] overflow-hidden border border-zinc-800/80 shadow-2xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm whitespace-nowrap">
              <thead className="bg-zinc-950/80 border-b border-zinc-800 text-xs uppercase tracking-widest font-bold text-zinc-500">
                <tr>
                  <th className="p-5">Jogo</th>
                  <th className="p-5 text-center">Palpite</th>
                  <th className="p-5 text-center">Status</th>
                  <th className="p-5 text-center">Pontos</th>
                  <th className="p-5 text-right">Data</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/50">
                {myAll.map((pred, idx) => {
                  const game = games.find(g => g.id === pred.gameId);
                  const st   = stLabel(pred, game);
                  return (
                    <tr key={pred.id} className="hover:bg-zinc-800/30 transition-colors animate-fade-in-up" style={{ animationDelay: `${idx * 30}ms` }}>
                      <td className="p-5 font-bold text-zinc-200">
                        {game ? `${translateTeam(game.teamA)} x ${translateTeam(game.teamB)}` : '—'}
                        {game?.status === 'finished' && (
                          <span className="block text-xs text-zinc-500 font-normal mt-0.5 font-mono">
                            Resultado: {game.scoreA} x {game.scoreB}
                          </span>
                        )}
                      </td>
                      <td className="p-5 text-center">
                        <span className="bg-zinc-900 px-4 py-1.5 rounded-xl font-mono font-black text-emerald-400 border border-zinc-700/50 shadow-inner text-base">
                          {pred.predictedScoreA} x {pred.predictedScoreB}
                        </span>
                      </td>
                      <td className="p-5 text-center">
                        <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border ${
                          st.color === 'amber'   ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' :
                          st.color === 'emerald' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                          'bg-blue-500/10 text-blue-400 border-blue-500/20'
                        }`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${st.color === 'amber' ? 'bg-amber-400 animate-pulse' : st.color === 'emerald' ? 'bg-emerald-400' : 'bg-blue-400'}`} />
                          {st.label}
                        </span>
                      </td>
                      <td className="p-5 text-center">
                        {game?.status === 'finished' ? (
                          <span className={`font-black text-xl ${(pred.pointsEarned || 0) === 3 ? 'text-emerald-400' : (pred.pointsEarned || 0) > 0 ? 'text-blue-400' : 'text-zinc-600'}`}>
                            {(pred.pointsEarned || 0) > 0 ? `+${pred.pointsEarned}` : '0'}
                          </span>
                        ) : (
                          <span className="text-zinc-600 text-xs font-bold">—</span>
                        )}
                      </td>
                      <td className="p-5 text-right text-zinc-500 text-xs font-medium">
                        {pred.createdAt ? new Date(pred.createdAt).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : '—'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

// NavButton extraído para fora do App para evitar re-criação a cada render
const NavButton = ({ id, icon: Icon, label, activeTab, setActiveTab }) => (
  <button 
    onClick={() => setActiveTab(id)} 
    className={`group relative flex items-center gap-3 px-5 py-4 rounded-2xl font-bold whitespace-nowrap transition-all duration-300 w-full overflow-hidden ${
      activeTab === id 
        ? 'text-zinc-950 shadow-[0_0_20px_rgba(16,185,129,0.2)]' 
        : 'text-zinc-400 hover:text-white hover:bg-zinc-900/50'
    }`}
  >
    {activeTab === id && <div className="absolute inset-0 bg-gradient-to-r from-emerald-500 to-teal-400"></div>}
    <div className="relative z-10 flex items-center gap-3">
      <Icon size={22} strokeWidth={activeTab === id ? 2.5 : 2} className={activeTab === id ? 'text-zinc-950' : 'text-zinc-500 group-hover:text-emerald-400 transition-colors'}/> 
      <span className="hidden md:inline text-lg tracking-tight">{label}</span>
    </div>
  </button>
);

export default function App() {
  const [user, setUser] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [activeTab, setActiveTab] = useState('jogos');
  const [authLoading, setAuthLoading] = useState(true);
  
  const [games, setGames] = useState([]);
  const [predictions, setPredictions] = useState([]);
  const [userProfiles, setUserProfiles] = useState([]);
  const [toast, setToast] = useState(null);
  const [plusConfig, setPlusConfig] = useState(null);

  const showToast = useCallback((message, type = 'info') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  }, []);

  const handleSavePlusConfig = useCallback(async (cfg) => {
    await setDoc(getDocPath('config', 'plus'), { price: cfg.price, pixKey: cfg.pixKey });
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      if (firebaseUser && !firebaseUser.isAnonymous) setUser(firebaseUser);
      else setUser(null);
      setAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!user) return;
    const unsubs = [];

    unsubs.push(onSnapshot(getCollectionPath('userProfiles'), (snap) => {
      const profiles = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      setUserProfiles(profiles);
      const myProfile = profiles.find(p => p.uid === user.uid);
      if (myProfile) setUserProfile(myProfile);
    }, (err) => console.error(err)));

    unsubs.push(onSnapshot(getCollectionPath('games'), (snap) => {
      setGames(snap.docs.map(d => ({ id: d.id, ...d.data() })).sort((a,b) => new Date(a.matchDate) - new Date(b.matchDate)));
    }, (err) => console.error(err)));

    unsubs.push(onSnapshot(getCollectionPath('predictions'), (snap) => {
      setPredictions(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    }, (err) => console.error(err)));

    // Configuração Plus (preço e PIX)
    unsubs.push(onSnapshot(getDocPath('config', 'plus'), (snap) => {
      if (snap.exists()) setPlusConfig(snap.data());
    }, (err) => console.error('[plusConfig onSnapshot]', err?.code, err?.message)));

    return () => unsubs.forEach(unsub => unsub());
  }, [user]);

  if (authLoading) return (
    <div className="min-h-screen bg-zinc-950 flex items-center justify-center">
      <div className="flex flex-col items-center gap-6">
        <div className="relative">
          <div className="absolute inset-0 bg-emerald-500 blur-xl opacity-20 rounded-full animate-pulse-slow"></div>
          <div className="w-20 h-20 bg-zinc-900 border border-zinc-800 rounded-2xl flex items-center justify-center relative z-10 shadow-2xl animate-float">
            <Trophy className="text-emerald-400 w-10 h-10 drop-shadow-[0_0_10px_rgba(16,185,129,0.5)]" />
          </div>
        </div>
        <div className="text-zinc-400 font-bold tracking-widest uppercase text-sm animate-pulse">Iniciando Sistema...</div>
      </div>
    </div>
  );

  if (!user || !userProfile) return <AuthScreen />;
  const isAdmin = userProfile?.isAdmin === true;

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-200 font-sans selection:bg-emerald-500/30">
      
      {/* Background Decorativo */}
      <div className="fixed top-0 left-0 w-full h-[50vh] bg-gradient-to-b from-emerald-950/20 to-transparent pointer-events-none z-0"></div>

      {/* Header Glassmorphism */}
      <header className="bg-zinc-950/70 backdrop-blur-xl border-b border-zinc-800/80 sticky top-0 z-40 supports-[backdrop-filter]:bg-zinc-950/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-24 flex items-center justify-between">
          
          <div className="flex items-center gap-4">
            <div className="bg-gradient-to-br from-emerald-400 to-teal-600 p-3 rounded-2xl shadow-[0_0_20px_rgba(16,185,129,0.3)] border border-emerald-300/20">
              <Trophy className="text-zinc-950 w-7 h-7" strokeWidth={2.5} />
            </div>
            <div className="flex flex-col">
              <span className="font-black text-2xl text-white leading-none tracking-tighter">Bolão <span className="text-emerald-400">PRO</span></span>
              <span className="text-[10px] text-emerald-500/80 font-bold uppercase tracking-widest mt-1">Cartola Edition</span>
            </div>
          </div>
          
          <div className="flex items-center gap-6">
            <div className="hidden sm:flex items-center gap-4 bg-zinc-900/80 px-5 py-2.5 rounded-[1.25rem] border border-zinc-800/80 shadow-inner">
              <div className="w-11 h-11 bg-zinc-950 rounded-xl flex items-center justify-center font-black text-xl text-emerald-400 border border-zinc-800 shadow-[0_0_10px_rgba(16,185,129,0.1)]">
                {userProfile.nickname.charAt(0).toUpperCase()}
              </div>
              <div className="flex flex-col">
                <div className="flex items-center gap-2">
                  <span className="text-base font-bold text-white leading-tight tracking-tight">{userProfile.nickname}</span>
                  {userProfile.isPlus && (
                    <span className="bg-fuchsia-500/20 text-fuchsia-300 border border-fuchsia-500/30 px-1.5 py-0.5 rounded-md text-[10px] font-black tracking-wider flex items-center gap-0.5">
                      <Star size={9}/> PLUS
                    </span>
                  )}
                </div>
                <span className="text-xs text-amber-400 font-bold flex items-center gap-1.5 mt-0.5">
                  <Medal size={12}/> {userProfile.totalPoints || 0} PTS
                </span>
              </div>
            </div>
            
            <button 
              aria-label="Sair da conta"
              onClick={() => signOut(auth)} 
              className="text-zinc-500 hover:text-rose-400 bg-zinc-900/80 hover:bg-rose-500/10 p-3.5 rounded-2xl transition-all border border-zinc-800 hover:border-rose-500/30 hover:shadow-[0_0_15px_rgba(243,64,105,0.2)]"
            >
              <LogOut size={22} />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-10 flex flex-col md:flex-row gap-10 relative z-10 pb-28 md:pb-10">
        
        {/* Sidebar Elegante */}
        <nav className="w-full md:w-72 shrink-0 flex md:flex-col gap-3 overflow-x-auto pb-4 md:pb-0 hide-scrollbar sticky top-32 h-max">
          <NavButton id="jogos"        icon={Flame}       label="Jogos & Cotas"  activeTab={activeTab} setActiveTab={setActiveTab} />
          <NavButton id="meus_palpites" icon={CheckCircle} label="Meus Palpites"  activeTab={activeTab} setActiveTab={setActiveTab} />
          <NavButton id="resultados"   icon={History}     label="Resultados"     activeTab={activeTab} setActiveTab={setActiveTab} />
          <NavButton id="minhas_cotas" icon={ScrollText}  label="Minhas Cotas"   activeTab={activeTab} setActiveTab={setActiveTab} />
          <NavButton id="ranking"      icon={Trophy}      label="Ranking Global" activeTab={activeTab} setActiveTab={setActiveTab} />
          
          {isAdmin && (
            <div className="md:mt-8 pt-6 md:border-t border-zinc-800/80">
              <button 
                onClick={() => setActiveTab('admin')} 
                className={`group relative flex items-center gap-3 px-5 py-4 rounded-2xl font-bold whitespace-nowrap transition-all duration-300 w-full overflow-hidden border ${
                  activeTab === 'admin' 
                    ? 'bg-indigo-500/10 text-indigo-400 border-indigo-500/30 shadow-[0_0_20px_rgba(99,102,241,0.15)]' 
                    : 'bg-zinc-900/40 text-zinc-400 border-zinc-800/50 hover:bg-zinc-900 hover:text-white'
                }`}
              >
                <Settings size={22} strokeWidth={activeTab === 'admin' ? 2.5 : 2} className={activeTab === 'admin' ? 'text-indigo-400' : 'group-hover:text-white'}/> 
                <span className="hidden md:inline text-lg tracking-tight">Painel Admin</span>
              </button>
            </div>
          )}
        </nav>

        {/* Dynamic Content Area com transição */}
        <div className="flex-1 min-w-0 pb-20">
          <div key={activeTab} className="animate-slide-up-fade">
            {activeTab === 'jogos'        && <GamesList games={games} currentUser={user} userProfile={userProfile} predictions={predictions} plusConfig={plusConfig} showToast={showToast} />}
            {activeTab === 'meus_palpites'&& <MyBets predictions={predictions} games={games} currentUser={user} />}
            {activeTab === 'resultados'   && <ResultsHistory games={games} predictions={predictions} currentUser={user} />}
            {activeTab === 'minhas_cotas' && <CotasHistory predictions={predictions} games={games} currentUser={user} />}
            {activeTab === 'ranking'      && <Ranking userProfiles={userProfiles} />}
            {activeTab === 'admin' && isAdmin && <AdminPanel games={games} predictions={predictions} userProfiles={userProfiles} showToast={showToast} plusConfig={plusConfig} onSavePlusConfig={handleSavePlusConfig} />}
          </div>
        </div>

      </main>

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      {/* Bottom Nav — Mobile only */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-zinc-950/90 backdrop-blur-xl border-t border-zinc-800/80 flex items-stretch">
        {[
          { id: 'jogos',        icon: Flame,      label: 'Jogos'      },
          { id: 'resultados',   icon: History,    label: 'Resultados' },
          { id: 'minhas_cotas', icon: ScrollText, label: 'Cotas'      },
          { id: 'ranking',      icon: Trophy,     label: 'Ranking'    },
          ...(isAdmin ? [{ id: 'admin', icon: Settings, label: 'Admin' }] : []),
        ].map(({ id, icon: Icon, label }) => (
          <button
            key={id}
            onClick={() => setActiveTab(id)}
            aria-label={label}
            className={`flex-1 flex flex-col items-center justify-center gap-1 py-3 transition-colors ${
              activeTab === id ? 'text-emerald-400' : 'text-zinc-500'
            }`}
          >
            <Icon size={22} strokeWidth={activeTab === id ? 2.5 : 2} />
            <span className="text-[10px] font-bold uppercase tracking-widest">{label}</span>
            {activeTab === id && <span className="absolute bottom-0 w-10 h-0.5 bg-emerald-400 rounded-full" />}
          </button>
        ))}
      </nav>

      <style dangerouslySetInnerHTML={{__html: `
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap');
        
        body { font-family: 'Inter', sans-serif; }
        
        .hide-scrollbar::-webkit-scrollbar { display: none; }
        .hide-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
        
        /* Keyframes Premium */
        @keyframes slide-up-fade {
          from { opacity: 0; transform: translateY(20px); filter: blur(4px); }
          to { opacity: 1; transform: translateY(0); filter: blur(0); }
        }
        .animate-slide-up-fade { animation: slide-up-fade 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        
        @keyframes fade-in-up {
          from { opacity: 0; transform: translateY(15px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in-up { animation: fade-in-up 0.6s cubic-bezier(0.16, 1, 0.3, 1) both; }

        @keyframes slide-down {
          0% { opacity: 0; transform: translate(-50%, -100%); }
          100% { opacity: 1; transform: translate(-50%, 0); }
        }
        .animate-slide-down { animation: slide-down 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards; }

        @keyframes float {
          0%, 100% { transform: translateY(0) scale(1); }
          50% { transform: translateY(-20px) scale(1.05); }
        }
        .animate-float { animation: float 8s ease-in-out infinite; }
        .animate-float-delayed { animation: float 8s ease-in-out 4s infinite; }

        @keyframes pulse-slow {
          0%, 100% { opacity: 0.1; transform: scale(1); }
          50% { opacity: 0.3; transform: scale(1.1); }
        }
        .animate-pulse-slow { animation: pulse-slow 4s ease-in-out infinite; }

        @keyframes shimmer {
          100% { transform: translateX(100%); }
        }
        .animate-shimmer { animation: shimmer 2s infinite; }
        
        @keyframes shrink {
          from { width: 100%; }
          to   { width: 0%; }
        }

        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-4px); }
          75% { transform: translateX(4px); }
        }
        .animate-shake { animation: shake 0.3s ease-in-out; }
      `}} />
    </div>
  );
}