/* =========================================================
   PC NET TECHNOLOGY — data layer
   -----------------------------------------------------------
   This is a lightweight, client-side "CMS" built on
   localStorage so the admin panel is fully functional out of
   the box with zero server setup.

   IMPORTANT (read this before deploying):
   localStorage lives inside ONE browser. Edits made in /admin
   will only be visible on the device/browser where you made
   them — they will NOT sync to other visitors automatically.
   This is fine for previewing content and for a single-editor
   workflow, but for a real multi-visitor site you'll want to
   swap PCNetStore's methods for calls to Firebase/Supabase or
   a small PHP/MySQL API on your NAS. See README.md.
   ========================================================= */

const PCNET_KEYS = {
  news: 'pcnet_news',
  downloads: 'pcnet_downloads',
  streaming: 'pcnet_streaming',
  auth: 'pcnet_admin_auth'
};

const PCNET_SEED = {
  news: [
    {
      id: 'n1',
      title: 'Nueva build recomendada para gaming 1440p',
      category: 'Tecnología',
      date: '2026-08-01',
      image: '',
      excerpt: 'Repasamos una configuración equilibrada de CPU, GPU y RAM para jugar a 1440p sin cuellos de botella.',
      icon: '🖥️'
    },
    {
      id: 'n2',
      title: 'Torneo comunitario PC Net: inscripciones abiertas',
      category: 'Eventos',
      date: '2026-08-05',
      image: '',
      excerpt: 'Abrimos inscripciones para el torneo 5v5 de la comunidad. Cupos limitados, premios para el podio.',
      icon: '🏆'
    },
    {
      id: 'n3',
      title: 'Ruta de aprendizaje: redes desde cero',
      category: 'Educación',
      date: '2026-08-08',
      image: '',
      excerpt: 'Iniciamos una serie de recursos gratuitos para entender routers, subredes y buenas prácticas de red doméstica.',
      icon: '📚'
    },
    {
      id: 'n4',
      title: 'Kratos07M vuelve a transmitir esta semana',
      category: 'Gaming',
      date: '2026-08-10',
      image: '',
      excerpt: 'Nuevo horario de transmisiones en el canal de Twitch. Revisa la sección Streaming para los próximos días.',
      icon: '🎮'
    },
    {
      id: 'n5',
      title: 'Cómo optimizar Windows para bajar la latencia',
      category: 'Tecnología',
      date: '2026-07-28',
      image: '',
      excerpt: 'Ajustes de energía, drivers y red que reducen el input lag sin arriesgar la estabilidad del sistema.',
      icon: '⚙️'
    },
    {
      id: 'n6',
      title: 'Resumen del último evento LAN de la comunidad',
      category: 'Eventos',
      date: '2026-07-20',
      image: '',
      excerpt: 'Fotos, resultados y momentos destacados del encuentro presencial más reciente de PC Net.',
      icon: '📸'
    }
  ],
  // Cada descarga admite un campo opcional "image": ruta a una foto/portada
  // (por ejemplo 'images/mi-descarga.png'). Si lo dejas vacío (''), la
  // tarjeta muestra el emoji de "icon" como antes, así que no rompe nada.
  downloads: [
    {
      id: 'd1',
      name: 'Guía PDF: Primeros pasos en redes',
      category: 'Recursos Educativos',
      description: 'Manual introductorio sobre configuración básica de redes domésticas y buenas prácticas de seguridad.',
      version: '1.0',
      size: '4.2 MB',
      date: '2026-07-15',
      url: '#',
      image: '',
      icon: '📚'
    },
    {
      id: 'd2',
      name: 'Overlay para streaming (plantilla)',
      category: 'Herramientas',
      description: 'Plantilla editable de overlay para OBS Studio, lista para personalizar con tus colores.',
      version: '2.1',
      size: '38 MB',
      date: '2026-07-22',
      url: '#',
      image: '',
      icon: '🛠️'
    },
    {
      id: 'd3',
      name: 'Benchmark de referencia (hoja de cálculo)',
      category: 'Software',
      description: 'Plantilla para registrar y comparar resultados de benchmarks de tu equipo a lo largo del tiempo.',
      version: '1.3',
      size: '1.1 MB',
      date: '2026-08-02',
      url: '#',
      image: '',
      icon: '💻'
    },
    {
      id: 'd4',
      name: 'Pack de recursos para nuevos miembros',
      category: 'Otros Archivos',
      description: 'Material de bienvenida con reglas de la comunidad, enlaces útiles y guía rápida del servidor.',
      version: '1.0',
      size: '6.8 MB',
      date: '2026-06-30',
      url: '#',
      image: '',
      icon: '📦'
    }
  ],
  streaming: {
    channel: 'kratos07m',
    title: 'KRATOS07M',
    tagline: 'Streaming en vivo',
    upcoming: [
      { id: 's1', day: 'Viernes', time: '20:00', game: 'Ranked competitivo + interacción con el chat' },
      { id: 's2', day: 'Sábado', time: '19:00', game: 'Sesión comunitaria: partidas con seguidores' },
      { id: 's3', day: 'Domingo', time: '18:00', game: 'Repaso de la semana + próximos torneos' }
    ]
  }
};

const PCNetStore = {
  _read(key, fallback){
    try{
      const raw = localStorage.getItem(key);
      if(!raw) return fallback;
      return JSON.parse(raw);
    }catch(e){
      console.error('PCNetStore read error', e);
      return fallback;
    }
  },
  _write(key, value){
    try{
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    }catch(e){
      console.error('PCNetStore write error', e);
      return false;
    }
  },

  init(){
    if(localStorage.getItem(PCNET_KEYS.news) === null){
      this._write(PCNET_KEYS.news, PCNET_SEED.news);
    }
    if(localStorage.getItem(PCNET_KEYS.downloads) === null){
      this._write(PCNET_KEYS.downloads, PCNET_SEED.downloads);
    }
    if(localStorage.getItem(PCNET_KEYS.streaming) === null){
      this._write(PCNET_KEYS.streaming, PCNET_SEED.streaming);
    }
  },

  getNews(){ return this._read(PCNET_KEYS.news, []); },
  saveNews(list){ return this._write(PCNET_KEYS.news, list); },

  getDownloads(){ return this._read(PCNET_KEYS.downloads, []); },
  saveDownloads(list){ return this._write(PCNET_KEYS.downloads, list); },

  getStreaming(){ return this._read(PCNET_KEYS.streaming, PCNET_SEED.streaming); },
  saveStreaming(obj){ return this._write(PCNET_KEYS.streaming, obj); },

  resetAll(){
    this._write(PCNET_KEYS.news, PCNET_SEED.news);
    this._write(PCNET_KEYS.downloads, PCNET_SEED.downloads);
    this._write(PCNET_KEYS.streaming, PCNET_SEED.streaming);
  },

  uid(prefix){
    return prefix + Date.now().toString(36) + Math.random().toString(36).slice(2,6);
  }
};

PCNetStore.init();
