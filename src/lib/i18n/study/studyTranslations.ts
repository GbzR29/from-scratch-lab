// src/lib/i18n/study/studyTranslations.ts
// Strings of the notebook panel (components/study): notes, board, timer.
// EN + PT; the other languages show English.

import { useLanguage } from "@/components/providers/LanguageProvider";

const en = {
  button: "Notebook",
  open: "Open the notebook: notes, board, timer and saved tracks",
  close: "Close the notebook",
  title: "Notebook",
  tabNotes: "Notes", tabBoard: "Board", tabTime: "Timer", tabSaved: "Saved", tabAll: "All notes", tabBoth: "Notes + board",
  larger: "Fill the screen", smaller: "Back to the side",
  resize: "Notebook size", resizeHint: "Drag to resize. Double-click for the usual size.",
  split: "Width of the notes",
  general: "General notes",
  saveFailed: "This browser could not save the last change: its storage is full or blocked. Download a backup in “All notes” before closing the page.",

  noteLabel: "Notes on this page",
  notePlaceholder: "What was new here? What is still unclear?",
  addSection: "Insert the section I am reading",
  words: "{n} words", word: "1 word",
  download: "Download .md",
  kept: "Kept only in this browser.",

  pen: "Pen", line: "Straight line", eraser: "Eraser",
  color: "Colour {n}", colorInk: "Ink colour", thin: "Thin", thick: "Thick",
  undo: "Undo", redo: "Redo", clear: "Clear the sheet", png: "Download PNG",
  sheet: "Sheet {n}", prevSheet: "Previous sheet", nextSheet: "Next sheet",
  canvas: "Drawing sheet",
  hand: "Move the sheet", handHint: "Move the sheet (or hold Space and drag, or use two fingers)",
  zoomIn: "Zoom in", zoomOut: "Zoom out", fit: "Show the whole sheet",

  save: "Save {title}", saveShort: "Save", savedShort: "Saved", unsave: "Remove {title} from the saved list",
  savedToast: "Saved in the notebook", seeSaved: "See list",
  savedTracks: "Tracks", savedLessons: "Lessons",
  savedNone: "Nothing saved yet. The bookmark on a track or a lesson puts it here.",
  goOn: "Continue: {title}", goOnN: "Continue at lesson {n}", begin: "Start at lesson 1",
  readOf: "{n} of {total} read", read: "read",

  focus: "Pomodoro", break: "Break", watch: "Stopwatch",
  start: "Start", pause: "Pause", resume: "Resume", reset: "Reset",
  minutes: "{n} min", length: "Length",
  focusOver: "Pomodoro finished. Time to rest your eyes.",
  breakOver: "Break finished.",
  startBreak: "Start the break", startFocus: "Start another pomodoro",
  sound: "Play a sound when the time is up",
  today: "Pomodoros today: {n}",
  timeHint: "It keeps counting while you change lessons or close the panel.",

  none: "No notes yet. What you write or draw on any lesson is listed here.",
  hasSheets: "{n} sheets", hasSheet: "1 sheet",
  remove: "Delete", removeSure: "Delete the notes and drawings of “{title}”? This cannot be undone.",
  backup: "Download backup", restore: "Restore from backup",
  restored: "Backup restored. Pages with notes: {n}. Saved: {s}.", restoreBad: "This file is not a notebook backup.",
  backupHint: "Clearing the browser's data deletes your notes and saved tracks. A backup also takes them to another device.",
};

const pt: typeof en = {
  button: "Caderno",
  open: "Abrir o caderno: notas, quadro, tempo e trilhas salvas",
  close: "Fechar o caderno",
  title: "Caderno",
  tabNotes: "Notas", tabBoard: "Quadro", tabTime: "Tempo", tabSaved: "Salvos", tabAll: "Todas", tabBoth: "Notas + quadro",
  larger: "Ocupar a tela inteira", smaller: "Voltar para o lado",
  resize: "Tamanho do caderno", resizeHint: "Arraste para mudar o tamanho. Clique duas vezes para voltar ao normal.",
  split: "Largura das notas",
  general: "Notas gerais",
  saveFailed: "O navegador não conseguiu salvar a última mudança: o armazenamento está cheio ou bloqueado. Baixe um backup em “Todas” antes de fechar a página.",

  noteLabel: "Notas desta página",
  notePlaceholder: "O que foi novo aqui? O que ainda não ficou claro?",
  addSection: "Inserir a seção que estou lendo",
  words: "{n} palavras", word: "1 palavra",
  download: "Baixar .md",
  kept: "Fica só neste navegador.",

  pen: "Caneta", line: "Linha reta", eraser: "Borracha",
  color: "Cor {n}", colorInk: "Cor da tinta", thin: "Fina", thick: "Grossa",
  undo: "Desfazer", redo: "Refazer", clear: "Limpar a folha", png: "Baixar PNG",
  sheet: "Folha {n}", prevSheet: "Folha anterior", nextSheet: "Próxima folha",
  canvas: "Folha de desenho",
  hand: "Mover a folha", handHint: "Mover a folha (ou segure Espaço e arraste, ou use dois dedos)",
  zoomIn: "Aproximar", zoomOut: "Afastar", fit: "Mostrar a folha toda",

  save: "Salvar {title}", saveShort: "Salvar", savedShort: "Salva", unsave: "Tirar {title} da lista de salvos",
  savedToast: "Salvo no caderno", seeSaved: "Ver lista",
  savedTracks: "Trilhas", savedLessons: "Aulas",
  savedNone: "Nada salvo ainda. O marcador de uma trilha ou de uma aula guarda ela aqui.",
  goOn: "Continuar: {title}", goOnN: "Continuar na aula {n}", begin: "Começar pela aula 1",
  readOf: "{n} de {total} lidas", read: "lida",

  focus: "Pomodoro", break: "Pausa", watch: "Cronômetro",
  start: "Iniciar", pause: "Pausar", resume: "Retomar", reset: "Zerar",
  minutes: "{n} min", length: "Duração",
  focusOver: "Pomodoro terminado. Hora de descansar os olhos.",
  breakOver: "Pausa terminada.",
  startBreak: "Começar a pausa", startFocus: "Começar outro pomodoro",
  sound: "Tocar um som quando o tempo acabar",
  today: "Pomodoros hoje: {n}",
  timeHint: "O tempo continua contando se você trocar de aula ou fechar o caderno.",

  none: "Nenhuma nota ainda. O que você escrever ou desenhar em qualquer aula aparece aqui.",
  hasSheets: "{n} folhas", hasSheet: "1 folha",
  remove: "Apagar", removeSure: "Apagar as notas e os desenhos de “{title}”? Não dá para desfazer.",
  backup: "Baixar backup", restore: "Restaurar backup",
  restored: "Backup restaurado. Páginas com notas: {n}. Salvos: {s}.", restoreBad: "Este arquivo não é um backup do caderno.",
  backupHint: "Limpar os dados do navegador apaga suas notas e trilhas salvas. O backup também serve para levar tudo a outro aparelho.",
};

export type StudyText = typeof en;

export function useStudyText(): StudyText {
  return useLanguage().language === "pt" ? pt : en;
}
