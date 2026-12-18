// Only Spanish and English are supported (UI and story language).
export const LANGUAGES = {
  es: { label: "Español", name: "Spanish" },
  en: { label: "English", name: "English" },
} as const;

export type Language = keyof typeof LANGUAGES;

export const DEFAULT_LANGUAGE: Language = "en";
export const STORAGE_KEY = "language";

export function isLanguage(value: unknown): value is Language {
  return typeof value === "string" && value in LANGUAGES;
}

export function getStoredLanguage(): Language | null {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return isLanguage(stored) ? stored : null;
  } catch {
    return null;
  }
}

export function detectLanguage(): Language {
  for (const tag of navigator.languages ?? [navigator.language]) {
    const code = tag.toLowerCase().split("-")[0];
    if (isLanguage(code)) return code;
  }
  return DEFAULT_LANGUAGE;
}

const en = {
  title: "Choose your own adventure",
  documentTitle: "Once upon a prompt",
  tagline: "Interactive stories written by an AI that lives in your browser. You decide what happens next.",
  start: "Start",
  starting: "Getting ready…",
  language: "Language",
  messageLabel: "Tell the story where to begin",
  messagePlaceholder: "A lighthouse keeper finds a door in the sea…",
  messagePlaceholder2: "A detective who can talk to cats investigates a stolen cake…",
  messagePlaceholder3: "The last robot on Earth finds a seed that is still alive…",
  messagePlaceholder4: "Two rival dragons are forced to share a very small cave…",
  options: "Options",
  send: "Send",
  sending: "Sending…",
  sessionNotInitialized: "Session is not initialized",
  sessionError: "Could not start the AI model. Check that your browser supports the built-in language model.",
  storyError: "Something went wrong while writing the story. Please try again.",
  finish: "Finish story",
  download: "Download PDF",
  previous: "Previous part",
  next: "Next part",
  theEnd: "The end",
  settings: "Story settings",
  settingsHint: "Applies to the next story you start; it can't be changed mid-story.",
  tone: "Tone",
  genre: "Genre",
  age: "Age group",
  any: "Any",
  tone_funny: "Funny",
  tone_dark: "Dark",
  tone_adventurous: "Adventurous",
  tone_romantic: "Romantic",
  tone_whimsical: "Whimsical",
  genre_fantasy: "Fantasy",
  genre_scifi: "Sci-fi",
  genre_mystery: "Mystery",
  genre_horror: "Horror",
  genre_adventure: "Adventure",
  age_children: "Children",
  age_teens: "Teens",
  age_adults: "Adults",
  toLight: "Switch to light mode",
  toDark: "Switch to dark mode",
  newStory: "Start a new story",
  newStoryConfirm: "Start a new story? You can come back to this one from the stories menu.",
  stories: "Your stories",
  openStories: "Open your stories",
  closeStories: "Close",
  noStories: "No stories yet",
  noStoriesHint: "The stories you write are saved in this browser and will show up here.",
  untitledStory: "Untitled story",
  statusInProgress: "In progress",
  statusFinished: "Finished",
  deleteStory: "Delete story",
  deleteStoryConfirm: "Delete this story? This can't be undone.",
  storiesBusy: "Wait for the current part to finish before switching stories.",
  cancel: "Cancel",
  stop: "Stop",
  writing: "Writing the story…",
  continueQuestion: "How should the story continue?",
  continueHint: "Choose a direction or describe your own continuation.",
  customContinuation: "Describe another continuation…",
  continue: "Continue",
  writeOwnContinuation: "Write my own continuation",
  languageMenu: "Change language",
  confirm: "Confirm",
  delete: "Delete",
  downloadStoryPdf: "Download PDF",
  browserWarning: "This feature is only available in Chromium-based browsers.",
  unsupportedBrowserText: "Your browser doesn't support the built-in language model. Open this page in one of these browsers:",
  openInBrowser: "Open the download page for",
  shareLinkLabel: "Link to this app",
  copyLink: "Copy link",
  linkCopied: "Link copied",
} as const;

export type TranslationKey = keyof typeof en;

export const DICTIONARY: Record<Language, Record<TranslationKey, string>> = {
  en,
  es: {
    title: "Elige tu propia aventura",
    documentTitle: "Érase una vez un prompt",
    tagline: "Historias interactivas escritas por una IA que vive en tu navegador. Tú decides qué pasa después.",
    start: "Empezar",
    starting: "Preparando…",
    language: "Idioma",
    messageLabel: "Dile a la historia por dónde empezar",
    messagePlaceholder: "Un farero encuentra una puerta en el mar…",
    messagePlaceholder2: "Un detective que habla con los gatos investiga el robo de una tarta…",
    messagePlaceholder3: "El último robot de la Tierra encuentra una semilla que sigue viva…",
    messagePlaceholder4: "Dos dragones rivales deben compartir una cueva diminuta…",
    options: "Opciones",
    send: "Enviar",
    sending: "Enviando…",
    sessionNotInitialized: "La sesión no está inicializada",
    sessionError: "No se pudo iniciar el modelo de IA. Comprueba que tu navegador admite el modelo de lenguaje integrado.",
    storyError: "Algo salió mal al escribir la historia. Inténtalo de nuevo.",
    finish: "Finalizar historia",
    download: "Descargar PDF",
    previous: "Parte anterior",
    next: "Parte siguiente",
    theEnd: "Fin",
    settings: "Ajustes de la historia",
    settingsHint: "Se aplica a la próxima historia que empieces; no se puede cambiar a mitad de una historia.",
    tone: "Tono",
    genre: "Género",
    age: "Edad",
    any: "Cualquiera",
    tone_funny: "Divertido",
    tone_dark: "Oscuro",
    tone_adventurous: "Aventurero",
    tone_romantic: "Romántico",
    tone_whimsical: "Fantasioso",
    genre_fantasy: "Fantasía",
    genre_scifi: "Ciencia ficción",
    genre_mystery: "Misterio",
    genre_horror: "Terror",
    genre_adventure: "Aventura",
    age_children: "Niños",
    age_teens: "Adolescentes",
    age_adults: "Adultos",
    toLight: "Cambiar a modo claro",
    toDark: "Cambiar a modo oscuro",
    newStory: "Empezar una nueva historia",
    newStoryConfirm: "¿Empezar una nueva historia? Podrás volver a esta desde el menú de historias.",
    stories: "Tus historias",
    openStories: "Abrir tus historias",
    closeStories: "Cerrar",
    noStories: "Aún no hay historias",
    noStoriesHint: "Las historias que escribas se guardan en este navegador y aparecerán aquí.",
    untitledStory: "Historia sin título",
    statusInProgress: "En curso",
    statusFinished: "Terminada",
    deleteStory: "Eliminar historia",
    deleteStoryConfirm: "¿Eliminar esta historia? No se puede deshacer.",
    storiesBusy: "Espera a que termine la parte actual antes de cambiar de historia.",
    cancel: "Cancelar",
    stop: "Detener",
    writing: "Escribiendo la historia…",
    continueQuestion: "¿Cómo continúa la historia?",
    continueHint: "Elige una dirección o describe otra continuación.",
    customContinuation: "Describe otra continuación…",
    continue: "Continuar",
    writeOwnContinuation: "Escribir mi propia continuación",
    languageMenu: "Cambiar idioma",
    confirm: "Confirmar",
    delete: "Eliminar",
    downloadStoryPdf: "Descargar PDF",
    browserWarning: "Esta funcionalidad solo está disponible en navegadores basados en Chromium.",
    unsupportedBrowserText: "Tu navegador no admite el modelo de lenguaje integrado. Abre esta página en uno de estos navegadores:",
    openInBrowser: "Abrir la página de descarga de",
    shareLinkLabel: "Enlace a esta aplicación",
    copyLink: "Copiar enlace",
    linkCopied: "Enlace copiado",
  },
};
