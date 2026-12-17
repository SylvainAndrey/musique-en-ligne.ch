/* =====================================================================
   Jeux de solfège — bibliothèque commune (thème, audio, notation, rythmes)
   Aucune dépendance externe. Expose window.MEL.
   ===================================================================== */
(function(){
"use strict";
/* Glyphes extraits de la police Bravura (SIL Open Font License 1.1, Steinberg Media Technologies)
   via VexFlow (licence MIT). Unités : 1 interligne = 10, origine = ligne de référence. */
const GLYPHS={"gClef":"M15.03-16.61C14.97-17.08 15.03-17.11 15.28-17.36C19.61-21.39 22.89-26.47 22.89-32.61C22.89-36.08 21.92-39.53 20.28-41.92C19.67-42.81 18.64-43.92 18.19-43.92C17.64-43.92 16.39-42.89 15.61-42C12.64-38.72 11.67-33.72 11.67-29.56C11.67-27.25 11.97-24.64 12.25-23C12.33-22.53 12.36-22.44 11.89-22.03C6.11-17.28 0-11.56 0-3.47C0 3.47 4.75 10.08 14.56 10.08C15.47 10.08 16.53 10 17.33 9.83C17.75 9.75 17.83 9.72 17.92 10.19C18.39 12.89 19 16.36 19 18.25C19 24.17 15 24.89 12.64 24.89C10.47 24.89 9.44 24.25 9.44 23.72C9.44 23.44 9.81 23.33 10.72 23.03C11.97 22.67 13.39 21.61 13.39 19.28C13.39 17.08 12 15.19 9.56 15.19C6.89 15.19 5.28 17.33 5.28 19.81C5.28 22.39 6.83 26.33 12.89 26.33C15.56 26.33 20.75 25.11 20.75 18.33C20.75 16.03 20.03 12.25 19.61 9.75C19.53 9.28 19.56 9.33 20.11 9.08C24.17 7.47 26.83 4.08 26.83-0.44C26.83-5.56 23.08-10.08 17.19-10.08C16.17-10.08 16.17-10.08 16.03-10.81ZM18.81-37.72C20.11-37.72 21.19-36.64 21.19-34.44C21.19-30 17.39-26.39 14.25-23.64C13.97-23.39 13.81-23.44 13.72-23.97C13.56-25 13.47-26.36 13.47-27.64C13.47-33.89 16.36-37.72 18.81-37.72ZM14.44-10.47C14.56-9.72 14.56-9.75 13.83-9.53C10.33-8.33 8.03-5.17 8.03-1.75C8.03 1.83 9.92 4.39 12.64 5.33C12.97 5.44 13.44 5.56 13.72 5.56C14.03 5.56 14.19 5.36 14.19 5.11C14.19 4.83 13.89 4.72 13.61 4.61C11.92 3.89 10.72 2.17 10.72 0.33C10.72-1.97 12.28-3.67 14.72-4.36C15.36-4.53 15.44-4.47 15.53-4.03L17.53 7.89C17.61 8.33 17.56 8.33 16.97 8.44C16.33 8.56 15.53 8.64 14.72 8.64C7.72 8.64 3.19 4.75 3.19-0.81C3.19-3.17 3.61-6.33 6.92-10.08C9.33-12.75 11.17-14.25 13.03-15.75C13.44-16.08 13.53-16.03 13.61-15.61ZM17.19-4.11C17.11-4.61 17.17-4.72 17.64-4.67C20.89-4.39 23.56-1.67 23.56 1.83C23.56 4.36 22.03 6.39 19.81 7.53C19.33 7.75 19.25 7.75 19.17 7.28Z",
 "fClef":"M10.08-10.47C3.11-10.47 0-5.39 0-1.56C0 1.64 1.67 4.39 4.92 4.39C7.44 4.39 9.17 2.64 9.17 0.17C9.17-2.39 7.28-4 5.33-4C4.25-4 3.83-3.72 3.33-3.72C2.81-3.72 2.67-4.03 2.67-4.44C2.67-6.03 5.08-8.97 9.17-8.97C13.39-8.97 15.25-4.81 15.25 1.47C15.25 12.64 9.72 18.89 0.39 24.19C0.03 24.39-0.19 24.61-0.19 24.92C-0.19 25.17-0.03 25.39 0.33 25.39C0.53 25.39 0.75 25.33 1 25.19C10.83 20.39 21.25 13.28 21.25 1.11C21.25-5.83 17-10.47 10.08-10.47ZM25.17-7.19C23.92-7.19 22.97-6.25 22.97-5C22.97-3.75 23.92-2.81 25.17-2.81C26.39-2.81 27.36-3.75 27.36-5C27.36-6.25 26.39-7.19 25.17-7.19ZM25.19 2.83C23.97 2.83 23.03 3.75 23.03 5C23.03 6.25 23.97 7.17 25.19 7.17C26.44 7.17 27.36 6.25 27.36 5C27.36 3.75 26.44 2.83 25.19 2.83Z",
 "noteheadBlack":"M3.89 5C7.44 5 11.81 1.72 11.81-1.67C11.81-3.72 10.19-5 7.92-5C3.53-5 0-1.75 0 1.67C0 3.75 1.72 5 3.89 5Z",
 "noteheadHalf":"M3.89 5C10.47 5 11.81-0.36 11.81-1.67C11.81-3.72 10.17-5 7.83-5C1.89-5 0-0.39 0 1.67C0 3.81 1.67 5 3.89 5ZM3 3.47C2.17 3.47 1.67 3.03 1.39 2.56C1.28 2.33 1.17 2.03 1.17 1.75C1.17-0.19 6.97-3.36 8.83-3.36C9.61-3.36 10.03-3 10.33-2.53C10.44-2.28 10.56-2.03 10.56-1.75C10.56-0.03 4.92 3.47 3 3.47Z",
 "restQuarter":"M3.11 1.53C3.75 2.33 4.33 3.08 4.83 3.92C4.92 4.08 5.08 4.39 5.08 4.47C5.08 4.53 5.08 4.61 5.03 4.64C4.97 4.81 4.81 4.83 4.61 4.83C4.44 4.83 4.11 4.75 3.97 4.72C3.92 4.72 3.83 4.72 3.81 4.72L3.47 4.61C1.39 4.61 0.03 6.47 0.03 8.44C0.03 10.44 1.75 12.39 4.67 14.64C5 14.89 5.39 15 5.72 15C6 15 6.28 14.92 6.33 14.75C6.36 14.64 6.39 14.56 6.39 14.47C6.39 14.11 6.08 13.81 5.75 13.53C5.25 13.53 4.81 12.44 4.72 12.08C4.61 11.75 4.56 11.39 4.56 11.03C4.56 9.39 5.39 8.11 7.08 8.11C8.25 8.11 9.56 8.56 10.25 8.81L10.28 8.83C10.44 8.89 10.53 8.89 10.61 8.89C10.72 8.89 10.81 8.83 10.81 8.72C10.81 8.25 9.75 6.92 9.33 6.44C7.81 4.61 6.56 3.11 6.56 0.89C6.56 0.83 6.56 0.81 6.56 0.75L6.61 0.47C6.61 0.44 6.61 0.39 6.61 0.36C6.75-1.97 8.19-3.89 9.25-5.53C9.36-5.72 9.39-5.92 9.39-6.11C9.39-6.53 9.25-6.89 9.25-6.89C9.25-6.89 3.33-13.92 2.64-14.61C2.44-14.81 2.17-14.92 1.92-14.92C1.53-14.92 1.11-14.64 1.11-14.08C1.11-13.89 1.17-13.67 1.28-13.44C1.44-13 3.72-10.97 3.72-8.08C3.72-6.61 3.11-4.89 1.33-3C0.92-2.61 0.75-2.17 0.75-1.83C0.75-1.28 1.17-0.89 1.17-0.89Z",
 "flag8thUp":"M9.53 31.61C9.53 31.61 10.56 27.81 10.56 24.67C10.56 19.67 8.47 14.97 5.97 10.97C3.92 7.81 2.25 4.36 1.61 0.53C1.47-0.11 1.17-0.36 0.75-0.36C0.33-0.36 0-0.25 0 0.25L0 9.81C2.64 10.28 6.44 15.72 7.89 19.11C8.47 20.47 8.83 22.75 8.83 25.11C8.83 26.92 8.56 28.81 7.89 30.61C7.81 30.83 7.75 31.03 7.75 31.19C7.75 31.83 8.17 32.19 8.39 32.36C8.64 32.53 9.33 32.28 9.53 31.61Z",
 "augmentationDot":"M4 0C4-1.11 3.11-2 2-2C0.89-2 0-1.11 0 0C0 1.11 0.89 2 2 2C3.11 2 4 1.11 4 0Z",
 "timeSig2":"M16.83 3.64C16.83 3.17 16.64 3.08 16.36 3.08C16.03 3.08 15.92 3.25 15.83 3.53L15.81 3.56C15.39 4.56 15.08 5.33 14.25 5.33C14.03 5.33 13.83 5.28 13.56 5.19C13.03 5 12.75 4.97 12.36 4.75C11.56 4.44 9.67 3.81 8.03 3.81C7.53 3.81 7 3.89 6.56 4.03C7.44 2.61 10.83 1.39 11.72 1.17C14.53 0.39 17.03-0.75 17.03-4.08C17.03-8.33 12.89-10.17 9.17-10.17C6.36-10.17 3.89-9.92 1.92-7.64C1.25-6.81 0.81-5.81 0.81-4.72C0.81-4.17 0.92-3.61 1.17-3C1.75-1.75 3-0.81 4.44-0.81C6.89-0.81 7.25-3.33 7.25-4.33C7.25-6.72 4.47-6.83 4.47-7.64C4.56-8.19 5.28-9.17 7.64-9.17C11.19-9.17 11.25-6.47 11.25-5.33C11.25-1.67 8.25 1.08 5.36 2.83C3.17 4.25 1.61 6.19 0.92 8.81L0.89 8.92C0.89 9.44 1.33 10.28 1.92 10.28C2.81 10.28 3.28 7.83 5.64 7.83C7.25 7.83 7.83 10 11.39 10C13.11 10 16.19 9.83 16.83 3.64Z",
 "timeSig3":"M8.53-9.92C8.47-9.92 8.44-9.92 8.36-9.92L8.08-9.97C8.03-9.97 7.97-9.97 7.92-9.97C4.47-9.97 1.03-7.67 1.03-5.56C1.03-4.25 1.81-2.47 4.28-2.33L4.47-2.33C6.25-2.33 7.11-3.61 7.11-4.92L7.11-5.25C7-6.72 6-6.81 5.81-6.89C5.61-6.97 5-6.89 5-7.44L5-7.61C5.08-8.28 6.33-8.61 6.67-8.61C10.08-8.61 10.39-6.47 10.39-5.53L10.39-5.25C10.39-2.28 8.03-1.11 5.53-1C5.11-0.97 4.56-0.75 4.56-0.33C4.56 0.17 5.25 0.17 5.56 0.17C10.17 0.17 10.53 3.28 10.53 3.81C10.53 8.03 8.36 8.53 7.47 8.53C7.33 8.53 7.17 8.47 7.11 8.47C6.81 8.44 6.03 8.44 6 7.83L6 7.64C6 6.75 6.89 6.17 6.92 5C6.92 3.33 5.75 2.11 4.03 2.11C3.89 2.11 3.75 2.11 3.61 2.17C2.92 2.28 2.17 2.67 1.67 3.19C1 3.81 0.81 4.75 0.81 5.64C0.89 8.75 3.72 9.97 7.64 10.03L8 10.03C11.97 10.03 16.03 8 16.03 4.47L16.03 4.19C15.97 3.03 15.67 2.28 14.92 1.39C14.67 1.08 14.36 0.81 13.97 0.56L13.11 0.08L11.81-0.28C11.61-0.33 11.47-0.33 11.39-0.47C11.36-0.56 11.36-0.61 11.36-0.67C11.36-0.83 11.39-1 11.53-1.03C11.97-1.17 12.39-1.19 12.75-1.39C14.36-2.17 15.19-3.19 15.19-5.03C15.19-8.72 10.19-9.81 8.53-9.92Z",
 "timeSig4":"M14.47 2.97L14.47-5.61C14.47-5.92 14.44-6.28 14-6.28C13.64-6.28 13.44-6.19 13.19-5.92L9.39-1.33C9.25-1.11 9.03-0.89 9.03-0.39L9.03 2.97L3.64 2.97C6.83 0.25 13.25-8.83 13.36-9.33L13.39-9.44C13.39-9.81 13.11-10.03 12.81-10.03C12.44-10.03 10.81-9.97 10.08-9.97C9.36-9.97 7.56-10.03 7.25-10.03C6.89-10.03 6.33-9.92 6.33-9.28C6.33-4.33 2.39 1.25 1.19 2.92L0.97 3.25C0.97 3.25 0.97 3.28 0.97 3.28L0.92 3.33C0.83 3.53 0.81 3.67 0.81 3.81C0.81 4.19 1.11 4.47 1.61 4.47L9.03 4.47L9.03 7C9.03 8.08 8.17 8.39 7.44 8.39C6.81 8.39 6.53 8.75 6.53 9.17C6.53 9.56 6.67 10 7.28 10L15.81 10C16.19 10 16.61 9.72 16.61 9.17C16.61 8.61 16.11 8.36 15.72 8.36C15.33 8.36 14.47 8.11 14.47 6.83L14.47 4.47L17.39 4.47C17.81 4.47 18 4.19 18 3.72C18 3.25 17.83 2.97 17.39 2.97Z",
 "accidentalSharp":"M9.47-4.72C9.75-4.83 9.97-5.17 9.97-5.39L9.97-8.25C9.97-8.44 9.83-8.56 9.67-8.56C9.61-8.56 9.56-8.56 9.47-8.53C9.47-8.53 8.67-8.19 8.47-8.17C8.19-8.17 7.92-8.36 7.92-8.67L7.92-13.56C7.92-13.81 7.67-14 7.36-14C6.97-14 6.72-13.81 6.72-13.56L6.72-8.36C6.67-7.97 6.56-7.44 6.19-7.19C5.72-6.92 4.36-6.36 3.67-6.19C3.33-6.19 3.19-6.67 3.19-7L3.19-11.81C3.19-12.03 2.92-12.25 2.64-12.25C2.25-12.25 2-12.03 2-11.81L2-6.39C2-5.83 1.75-5.44 1.53-5.33C1.28-5.19 0.47-4.89 0.47-4.89C0.19-4.81 0-4.47 0-4.25L0-1.39C0-1.17 0.11-1.03 0.36-1.03L0.44-1.08C0.47-1.08 1.08-1.33 1.39-1.47L1.44-1.53C1.75-1.53 2-1.11 2-0.81L2 3.17C2 3.61 1.81 3.97 1.56 4.08C1.33 4.17 0.47 4.53 0.47 4.53C0.19 4.61 0 4.92 0 5.17L0 8C0 8.25 0.11 8.36 0.36 8.36L0.44 8.33C0.47 8.33 1.03 8.08 1.39 7.97C1.44 7.92 1.47 7.92 1.53 7.92C1.81 7.92 2 8.36 2 8.56L2 13.47C2 13.72 2.25 13.92 2.53 13.92C2.92 13.92 3.19 13.72 3.19 13.47L3.19 7.92C3.19 7.39 3.39 7.11 3.61 7.03L6.03 6.03C6.03 6.03 6.08 6.03 6.08 6.03L6.17 6C6.53 6 6.72 6.47 6.72 6.72L6.72 11.72C6.72 11.97 6.97 12.17 7.25 12.17C7.67 12.17 7.92 11.97 7.92 11.72L7.92 6.03C7.92 5.72 8.08 5.25 8.36 5.11C8.64 5 9.47 4.67 9.47 4.67C9.75 4.56 9.97 4.25 9.97 4L9.97 1.17C9.97 0.97 9.83 0.83 9.67 0.83C9.61 0.83 9.56 0.83 9.47 0.89L8.44 1.28C8.19 1.28 7.92 1.03 7.92 0.56L7.92-3.17C7.92-3.44 8.11-4.19 8.44-4.33ZM6.72 1.81C6.47 2.61 4.61 3.39 3.67 3.39C3.44 3.39 3.25 3.33 3.19 3.19C3.11 3.03 3.08 2.17 3.08 1.19C3.08-0.03 3.11-1.44 3.19-1.75C3.28-2.44 5.11-3.28 6.11-3.28C6.39-3.28 6.64-3.19 6.72-3.03C6.81-2.83 6.89-1.83 6.89-0.75C6.89 0.33 6.81 1.44 6.72 1.81Z",
 "accidentalFlat":"M0.47 6.81C0.61 6.97 0.72 7 0.83 7C0.97 7 1.08 6.92 1.08 6.92C2.28 6.25 3.25 5.17 4.25 4.47C7.81 2 9.03-0.44 9.03-2.28C9.03-4.56 7.28-6 5.44-6.11C4.75-6.11 3.81-5.81 3.25-5.44C3-5.25 2.56-4.89 2.36-4.89C2.28-4.89 2.25-4.89 2.17-4.92C1.89-5.03 1.72-5.33 1.72-5.61C1.75-6.47 2-16.08 2-16.89C2-17.33 1.64-17.56 1.25-17.56C0.67-17.56 0.03-17.17 0-16.44C0-16.44 0.17 6.39 0.47 6.81ZM1.89 3.25C1.89 3.25 1.75 0.83 1.75-0.75C1.75-1.39 1.81-1.89 1.83-2.03C2.11-2.83 3.72-4 4.64-4C5.81-4 6.28-2.67 6.28-1.67C6.28 0.47 4.44 2.64 2.72 3.72C2.56 3.81 2.44 3.83 2.33 3.83C1.97 3.83 1.89 3.44 1.89 3.25Z",
 "rest8th":"M5.36-4.28C5.36-5.75 4.17-6.97 2.67-6.97C1.19-6.97 0-5.75 0-4.28C0-3.44 0.47-2.72 1.08-2.25C1.72-1.81 2.47-1.56 3.25-1.56C3.81-1.56 4.36-1.67 4.81-1.83C5.36-2 5.72-2.17 6.25-2.44C6.33-2.47 6.39-2.47 6.44-2.47C6.61-2.47 6.64-2.33 6.64-2.11C6.64-2 6.64-1.83 6.61-1.67C6.47-1.08 3.61 6.89 2.89 9.53C2.89 10 3.81 10.03 4.03 10.03C4.47 10.03 5.03 9.97 5.44 9.64C5.56 9.56 9.47-4.47 9.47-4.47C9.64-5.19 9.83-5.83 9.89-6.03C9.89-6.44 9.47-6.64 9.39-6.67C9.33-6.67 9.19-6.67 8.97-6.53C8.67-6.28 6.67-3.89 5.36-3.89Z",
 "rest16th":"M8.33-4.44C8.33-5.97 7.11-7.17 5.61-7.17C4.11-7.17 2.89-5.97 2.89-4.44C2.89-2.81 4.56-1.72 6.08-1.72C7.17-1.72 8.28-2.08 9.19-2.61C9.33-2.64 9.39-2.67 9.47-2.67C9.61-2.67 9.67-2.61 9.67-2.39C9.67-1.75 7.64 4.19 7.36 4.81C7.03 5.56 5.97 6.03 5.39 6.03C5.44 5.89 5.44 5.75 5.44 5.64C5.44 4.11 4.19 2.92 2.72 2.92C1.19 2.92 0 4.11 0 5.64C0 7.28 1.67 8.36 3.19 8.36C4.25 8.36 5.28 8 6.19 7.53C6.28 7.53 6.36 7.61 6.36 7.75L6.33 7.81C6.33 7.83 6.33 7.83 6.33 7.83L2.53 19.17C2.53 19.17 2.53 19.19 2.53 19.19L2.47 19.25C2.47 19.61 2.83 20 3.72 20C4.89 20 5.08 19.53 5.25 19.08L9.89 3.83C10.92 0.44 11.67-2.25 11.67-2.25C11.67-2.25 12.67-5.75 12.75-6.28C12.75-6.36 12.81-6.39 12.81-6.44C12.81-6.67 12.47-6.83 12.39-6.89C12.19-6.89 12.08-6.81 11.97-6.72C11.67-6.47 9.67-4.08 8.33-4.03Z",
 "flag16thUp":"M10.89 31.83C11.03 31.64 11.17 29.36 11.17 27.44L11.17 26.56C11.17 24.89 10.72 23.25 10 21.75C10 21.64 9.97 21.56 9.97 21.39C9.97 21.33 9.97 21.25 10 21.11C10.11 20.89 11 18.47 11 16.03C11 15.53 10.97 15.08 10.89 14.61C10.47 11.89 9.44 10.75 6.56 7.64C4.39 5.33 2.17 4.67 1.47 0.44C1.39 0 0.92-0.08 0.67-0.08C0.44-0.08 0 0.03 0 0.33L0 15.83L0.19 15.83C2.67 15.92 5.53 16 8.28 21.61C9.19 23.53 9.56 25.47 9.56 27.56C9.56 28.72 9.44 29.92 9.25 31.11C9.19 31.28 9.19 31.36 9.19 31.47C9.19 32 9.53 32.53 10.08 32.53C10.36 32.53 10.64 32.36 10.89 31.83ZM8.36 18.36C7.72 17.36 7.03 16.56 6.19 15.61C4.33 13.44 2.47 12.47 1.64 9.19C1.61 9.17 1.61 9.11 1.61 9.08C1.61 8.92 1.83 8.67 2.17 8.67L2.47 8.67C4.92 8.67 7.08 10.92 8.39 12.89C9.11 13.92 9.47 15.17 9.47 16.44C9.47 16.72 9.47 16.97 9.44 17.25C9.36 17.56 9.36 17.97 9.17 18.28C9.11 18.39 8.83 18.53 8.64 18.53C8.53 18.53 8.44 18.47 8.36 18.36Z",
 "timeSig1":"M0.97-0.53C0.97-0.53 0.81-0.28 0.81 0C0.81 0.19 0.92 0.44 1.25 0.56C1.39 0.61 1.56 0.64 1.61 0.64C2 0.64 2.17 0.28 2.17 0.28C2.17 0.28 3.89-2.47 4.33-3.25C4.47-3.53 4.64-3.64 4.72-3.64C4.89-3.64 4.97-3.33 4.97-3.08L4.97 7.25C4.97 8.17 4.03 8.75 3.19 8.75C2.92 8.75 2.53 8.89 2.53 9.36C2.53 9.81 2.89 10 3.39 10L11.92 10C12.56 10 12.56 9.36 12.56 9.36C12.56 9.36 12.56 8.75 11.97 8.75C11.39 8.75 10.67 8.03 10.67 7.36L10.67-9.11C10.67-9.75 10.44-10 9.89-10.03C9.33-10.03 8.33-9.89 7.81-9.89C7.03-9.89 6.33-9.92 5.72-10C5.64-10 5.56-10.03 5.53-10.03C5.11-10.03 4.97-9.64 4.81-9.28Z",
 "timeSig6":"M12.19-3.33C13.89-3.33 15.39-4.64 15.39-6.36C15.39-6.53 15.39-6.64 15.36-6.81C14.97-9.36 11.83-10.03 9.67-10.03C6.64-10 3.81-8.53 2.36-5.81C1.47-4.11 0.81-2 0.81-0.11L0.81 0.03C0.83 1.89 1.17 3.97 2.03 5.56C3.67 8.53 5.64 9.97 9 9.97C10.81 9.97 12.81 9.67 14.25 8.53C15.64 7.39 16.56 5.61 16.56 3.81C16.56 0.67 13.61-2 10.53-2C9.25-2 7.92-1.53 6.89-0.61C6.81-0.53 6.72-0.53 6.64-0.53C6.39-0.53 6.28-0.83 6.28-1.47C6.39-8.89 8.75-9.08 9.61-9.08C10.39-9.08 10.92-8.89 10.92-8.47C10.92-7.92 10.17-7.44 9.92-6.97C9.72-6.61 9.64-6.19 9.64-5.81C9.64-5.19 9.83-4.61 10.25-4.17C10.53-3.64 11.67-3.33 12.19-3.33ZM8.89-0.08C10.17-0.08 11.25 1.92 11.25 4.39C11.25 6.89 10.17 8.89 8.89 8.89C7.61 8.89 6.56 6.89 6.56 4.39C6.56 1.92 7.61-0.08 8.89-0.08Z",
 "timeSig8":"M13.36-1.44C14.81-2.36 15.75-3.67 15.75-5.67C15.75-9.75 9.89-10.36 8.81-10.36C4.17-10.36 1-8.25 1-4.89C1-2.11 2.56-0.64 4.47 0.44C2.39 1.44 0.81 2.75 0.81 5.28C0.81 8.75 4.39 10.36 8.36 10.36C12.36 10.36 16.64 8.64 16.64 3.25C16.64 0.83 15.25-0.47 13.36-1.44ZM11.28-2.36C8.08-3.47 4.67-4.17 4.67-6.67C4.67-8.36 6.97-9.19 8.72-9.19C10-9.19 13.39-8.56 13.39-5.75C13.39-4.17 12.61-3.11 11.28-2.36ZM8.19 9.03C5.53 9.03 3.08 7.67 3.08 5.08C3.08 3.47 4.47 2 6.25 1.33C9.17 2.61 12.11 3.44 12.11 6.08C12.11 7.67 10.89 9.03 8.19 9.03Z",
 "noteheadWhole":"M8.64-5C3.33-5 0-2.81 0-0.08C0 2.61 2.28 5 8.25 5C14.81 5 16.89 2.72 16.89-0.08C16.89-2.92 12.36-5 8.64-5ZM4.44-2.53C4.89-3.92 6.36-4.11 7.61-4.11C10.36-4.11 12.56-1.17 12.56 1.25C12.56 2.47 12.03 3.61 10.72 3.92C10.33 4.03 9.89 4.08 9.47 4.08C8.03 4.08 6.56 3.11 5.72 2C4.92 1.08 4.33-0.28 4.33-1.56C4.33-1.89 4.36-2.19 4.44-2.53Z",
 "timeSigCommon":"M9.33-10.03C3.64-10.03 0.19-5 0.19 0.39C0.19 3 1.17 5.28 2.81 7.28C4.33 9.11 6.53 9.97 8.92 9.97C15.92 9.97 16.97 3.61 16.97 2.44C16.97 1.56 16.53 1.56 16.36 1.56C16.03 1.56 15.75 1.61 15.75 2.28C15.75 7.44 11.36 8.64 10.08 8.64C6.83 8.64 5.11 5.47 5.11-1.11C5.11-7.72 8.17-9.08 10.33-9.08C12.39-9.08 13.25-8.11 13.25-7.72C13.25-7.36 13.11-6.83 12.53-6.83C10.92-6.83 10-5.11 10-3.89C10-1.61 11.97-0.89 13.08-0.89C13.08-0.89 16.11-1 16.11-4.33C16.11-9.56 10.08-10.03 9.33-10.03Z"};
const MEL=window.MEL={GLYPHS};
const root=document.documentElement;
const params=new URLSearchParams(location.search);
MEL.params=params;
MEL.$=s=>document.querySelector(s);
MEL.$$=s=>Array.from(document.querySelectorAll(s));
MEL.esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
MEL.store={
  get(k,d){try{const v=localStorage.getItem(k);return v===null?d:JSON.parse(v)}catch(e){return d}},
  set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}},
  del(k){try{localStorage.removeItem(k)}catch(e){}}
};
MEL.rand=n=>Math.floor(Math.random()*n);
MEL.pick=a=>a[MEL.rand(a.length)];

/* ---------------------------------------------------------------
   Thème clair / sombre — même mécanisme que le site :
   attribut data-theme sur <html>, clé localStorage « mel-theme »
   (valeur brute 'dark' | 'light'), sinon préférence du système.
   --------------------------------------------------------------- */
const sysDark=()=>!!(window.matchMedia&&matchMedia('(prefers-color-scheme: dark)').matches);
MEL.theme=()=>root.dataset.theme||(sysDark()?'dark':'light');
function setTheme(t,save){
  if(t!=='dark'&&t!=='light')return;
  root.dataset.theme=t;
  if(save){try{localStorage.setItem('mel-theme',t)}catch(e){}}
}
if(params.get('theme'))setTheme(params.get('theme'),false);
document.addEventListener('click',e=>{
  const b=e.target.closest&&e.target.closest('[data-theme-toggle]');
  if(b)setTheme(MEL.theme()==='dark'?'light':'dark',true);
});
/* le site change de thème (même domaine) → l'iframe suit */
window.addEventListener('storage',e=>{
  if(e.key!=='mel-theme')return;
  if(e.newValue)setTheme(e.newValue,false);else delete root.dataset.theme;
});
window.addEventListener('message',e=>{
  if(e.data&&e.data.type==='mel-theme')setTheme(e.data.theme,false);
});

/* ---------------------------------------------------------------
   Intégration : dans une iframe (ou ?embed=1) on masque l'en-tête
   et on envoie la hauteur au parent.
   --------------------------------------------------------------- */
let embedded=params.get('embed')==='1';
try{if(window.self!==window.top&&params.get('embed')!=='0')embedded=true}catch(e){embedded=true}
MEL.embedded=embedded;
if(embedded)root.classList.add('is-embed');
function postHeight(){try{parent.postMessage({type:'mel-jeu-hauteur',h:document.documentElement.scrollHeight},'*')}catch(e){}}
if(embedded){
  if('ResizeObserver' in window)new ResizeObserver(postHeight).observe(document.body||root);
  window.addEventListener('load',postHeight);
}

/* ---------------------------------------------------------------
   Audio (Web Audio) — tous les sons sont synthétisés
   --------------------------------------------------------------- */
let ctx=null;
MEL.audio=function(){
  if(!ctx){
    const AC=window.AudioContext||window.webkitAudioContext;
    if(!AC)return null;
    ctx=new AC();
  }
  if(ctx.state==='suspended')ctx.resume();
  return ctx;
};
/* iOS : débloquer le son au premier contact */
function unlock(){
  const c=MEL.audio();if(!c)return;
  const b=c.createBuffer(1,1,22050),s=c.createBufferSource();s.buffer=b;s.connect(c.destination);s.start(0);
  window.removeEventListener('pointerdown',unlock,true);window.removeEventListener('touchend',unlock,true);window.removeEventListener('keydown',unlock,true);
}
/* touchend : iPad anciens (iOS < 13), sans événements « pointer » */
window.addEventListener('pointerdown',unlock,true);window.addEventListener('touchend',unlock,true);window.addEventListener('keydown',unlock,true);

function env(g,t,peak,dur){g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(peak,t+0.004);g.gain.exponentialRampToValueAtTime(0.0001,t+dur)}
MEL.click=function(t,accent){
  const c=MEL.audio();if(!c)return;
  const o=c.createOscillator(),g=c.createGain();
  o.type='square';o.frequency.value=accent?1750:1150;env(g,t,accent?0.2:0.12,0.045);
  o.connect(g).connect(c.destination);o.start(t);o.stop(t+0.06);
};
/* Claves : deux bâtons de bois dur frappés l'un contre l'autre.
   Un mode de vibration principal net (~1,65 kHz, plus grave que le métronome
   à 1,75 kHz et de timbre très différent) qui s'éteint en ~0,06 s (son sec),
   deux modes supérieurs inharmoniques plus brefs, et le « tac » du choc
   (bruit filtré de quelques millisecondes). */
let noiseBuf=null;
function noise(c){
  if(!noiseBuf||noiseBuf.sampleRate!==c.sampleRate){
    const n=Math.round(c.sampleRate*0.03);noiseBuf=c.createBuffer(1,n,c.sampleRate);
    const d=noiseBuf.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;
  }
  return noiseBuf;
}
MEL.clave=function(t,c,out){
  c=c||MEL.audio();if(!c)return;
  out=out||c.destination;
  const bus=c.createGain();bus.gain.value=0.9;bus.connect(out);
  // modes : fréquence (Hz), amplitude, durée de décroissance (s)
  [[1650,0.6,0.06],[1650*2.76,0.1,0.018],[1650*5.4,0.04,0.008]].forEach(([f,a,d])=>{
    const o=c.createOscillator(),g=c.createGain();
    o.type='sine';o.frequency.setValueAtTime(f*1.012,t);o.frequency.exponentialRampToValueAtTime(f,t+0.012);
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(a,t+0.0008);
    g.gain.setTargetAtTime(0,t+0.0008,d/4.6);
    o.connect(g).connect(bus);o.start(t);o.stop(t+d+0.02);
  });
  const s=c.createBufferSource(),hp=c.createBiquadFilter(),ng=c.createGain();
  s.buffer=noise(c);hp.type='bandpass';hp.frequency.value=2400;hp.Q.value=0.8;
  ng.gain.setValueAtTime(0.45,t);ng.gain.setTargetAtTime(0,t,0.0012);
  s.connect(hp).connect(ng).connect(bus);s.start(t);s.stop(t+0.02);
};
MEL.wood=function(t){MEL.clave(t)};
/* bloc de bois grave : l'autre voix d'une polyrythmie en mode solo (bien distinct des claves) */
MEL.block=function(t){
  const c=MEL.audio();if(!c)return;
  const bus=c.createGain();bus.gain.value=0.8;bus.connect(c.destination);
  [[520,0.55,0.11],[520*2.3,0.12,0.04]].forEach(([f,a,d])=>{
    const o=c.createOscillator(),g=c.createGain();o.type='sine';
    o.frequency.setValueAtTime(f*1.05,t);o.frequency.exponentialRampToValueAtTime(f,t+0.02);
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(a,t+0.002);g.gain.setTargetAtTime(0,t+0.002,d/4.6);
    o.connect(g).connect(bus);o.start(t);o.stop(t+d+0.03);
  });
};
MEL.tapSound=function(){
  const c=MEL.audio();if(!c)return;
  const t=c.currentTime,o=c.createOscillator(),g=c.createGain();
  o.type='sine';o.frequency.setValueAtTime(300,t);o.frequency.exponentialRampToValueAtTime(140,t+0.07);
  env(g,t,0.35,0.09);o.connect(g).connect(c.destination);o.start(t);o.stop(t+0.1);
};
MEL.tone=function(freq,dur,when){
  const c=MEL.audio();if(!c)return;
  const t=(when||c.currentTime)+0.01;dur=dur||0.9;
  [[1,'triangle',0.28],[2,'sine',0.06],[3,'sine',0.025]].forEach(([m,type,a])=>{
    const o=c.createOscillator(),g=c.createGain();
    o.type=type;o.frequency.value=freq*m;env(g,t,a,dur);
    o.connect(g).connect(c.destination);o.start(t);o.stop(t+dur+0.05);
  });
};
MEL.chime=function(good){
  const c=MEL.audio();if(!c)return;const t=c.currentTime;
  (good?[659.25,987.77]:[311.13,233.08]).forEach((f,i)=>MEL.tone(f,0.35,t+i*0.11));
};

/* ---------------------------------------------------------------
   Notes : step = octave*7 + index (do=0). mi4 = 30, sol2 = 18.
   --------------------------------------------------------------- */
MEL.NAMES=['do','ré','mi','fa','sol','la','si'];
const SEMI=[0,2,4,5,7,9,11];
MEL.CLEFS={
  sol:{label:'clé de sol',bottom:30,ranges:{1:[30,38],2:[28,40],3:[26,42]}},
  fa:{label:'clé de fa',bottom:18,ranges:{1:[18,26],2:[16,28],3:[14,30]}}
};
MEL.freqOf=function(step){const o=Math.floor(step/7),l=step%7;const midi=12*(o+1)+SEMI[l];return 440*Math.pow(2,(midi-69)/12)};
MEL.randomStep=function(clef,level,prev){
  const [lo,hi]=MEL.CLEFS[clef].ranges[MEL.NLEVELS[level]?MEL.NLEVELS[level].range:1];let s;
  do{s=lo+MEL.rand(hi-lo+1)}while(s===prev&&hi>lo);
  return s;
};
/* Niveaux de lecture : 1 à 3 = une note ; 4 à 6 = des mesures de plusieurs notes.
   range = tessiture (CLEFS.ranges), len = nombre de notes, bar = temps par mesure. */
MEL.NLEVELS={
  1:{range:1,len:1,label:'une note dans la portée'},
  2:{range:2,len:1,label:'+ 1 ligne supplémentaire'},
  3:{range:3,len:1,label:'+ 2 lignes supplémentaires'},
  4:{range:2,len:4,bar:4,label:'mesure à 4 temps, 4 notes'},
  5:{range:3,len:6,bar:3,label:'2 mesures à 3 temps, 6 notes'},
  6:{range:3,len:8,bar:4,label:'2 mesures à 4 temps, 8 notes'}
};
MEL.NLEVEL_MAX=6;
/* temps de réponse en mode classe : une suite de notes laisse plus de temps qu'une note seule */
MEL.qTime=function(cfg){const lv=cfg.game==='rythme'?null:MEL.NLEVELS[cfg.level];
  return lv&&lv.len>1?Math.min(120,Math.round(cfg.time*(1+(lv.len-1)*0.6))):cfg.time};
/* Suite de notes : mouvement surtout conjoint ou par petits sauts (jusqu'à la sixte), sans répétition. */
MEL.randomSeq=function(clef,level){
  const lv=MEL.NLEVELS[level]||MEL.NLEVELS[4],[lo,hi]=MEL.CLEFS[clef].ranges[lv.range];
  const out=[lo+MEL.rand(hi-lo+1)];
  while(out.length<lv.len){
    const p=out[out.length-1];let s,tries=0;
    do{const iv=MEL.pick([1,1,1,2,2,2,3,3,4,5]);s=p+(Math.random()<0.5?-iv:iv);tries++}
    while((s<lo||s>hi)&&tries<40);
    if(s<lo||s>hi)s=p+(p<(lo+hi)/2?2:-2);
    out.push(s);
  }
  return out;
};

/* ---------------------------------------------------------------
   Notation SVG — glyphes Bravura (1 interligne = 10 unités)
   --------------------------------------------------------------- */
const f1=v=>Math.round(v*100)/100;
function glyph(name,x,y,L,cls){return `<path class="${cls||'gl'}" d="${GLYPHS[name]}" transform="translate(${f1(x)} ${f1(y)}) scale(${f1(L/10)})"/>`}
MEL.glyph=glyph;
const HEAD_W=1.18; // largeur de tête de note en interlignes

/* Note isolée sur une portée.
   o = {clef, step, showNote, state:'good'|'miss'|'', label, W, L} */
MEL.staffSVG=function(o){
  const L=o.L||12,W=o.W||360,H=Math.round(L*11.5);
  const c=MEL.CLEFS[o.clef],bottomY=Math.round(H/2+2*L),x0=L*0.5,x1=W-L*0.5;
  const lw=f1(Math.max(1,L*0.11));
  const yOf=s=>bottomY-(s-c.bottom)*L/2;
  let h=`<svg class="mus" viewBox="0 0 ${W} ${H}" role="img" aria-label="${o.ariaLabel||'Note à identifier sur la portée'}">`;
  for(let i=0;i<5;i++){const y=bottomY-i*L;h+=`<line class="ln" stroke-width="${lw}" x1="${x0}" x2="${x1}" y1="${y}" y2="${y}"/>`}
  h+=`<line class="ln" stroke-width="${lw}" x1="${x0}" x2="${x0}" y1="${bottomY-4*L}" y2="${bottomY}"/>`;
  h+=`<line class="ln" stroke-width="${lw}" x1="${x1}" x2="${x1}" y1="${bottomY-4*L}" y2="${bottomY}"/>`;
  h+=o.clef==='sol'?glyph('gClef',x0+L*0.7,bottomY-L,L):glyph('fClef',x0+L*0.7,bottomY-3*L,L);
  if(o.showNote!==false&&o.step!=null){
    const s=o.step,nx=o.nx||W*0.6,y=yOf(s),top=c.bottom+8;
    const hx=nx-HEAD_W*L/2,ext=L*0.42,llw=f1(Math.max(1.2,L*0.16));
    h+=`<g class="${o.state||''}">`;
    for(let k=c.bottom-2;k>=s;k-=2){const yy=yOf(k);h+=`<line class="ln" stroke-width="${llw}" x1="${f1(hx-ext)}" x2="${f1(hx+HEAD_W*L+ext)}" y1="${yy}" y2="${yy}"/>`}
    for(let k=top+2;k<=s;k+=2){const yy=yOf(k);h+=`<line class="ln" stroke-width="${llw}" x1="${f1(hx-ext)}" x2="${f1(hx+HEAD_W*L+ext)}" y1="${yy}" y2="${yy}"/>`}
    h+=glyph('noteheadBlack',hx,y,L);
    const sw=L*0.12,up=s<c.bottom+4;
    h+=up?`<rect class="fill" x="${f1(hx+HEAD_W*L-sw)}" y="${f1(y-3.5*L)}" width="${f1(sw)}" height="${f1(3.5*L-0.17*L)}"/>`
         :`<rect class="fill" x="${f1(hx)}" y="${f1(y+0.17*L)}" width="${f1(sw)}" height="${f1(3.5*L-0.17*L)}"/>`;
    h+='</g>';
    if(o.label)h+=`<g class="${o.state||''}"><text class="lbl" x="${f1(nx+L*2.2)}" y="${f1(y+L*0.6)}" font-size="${f1(L*1.7)}" fill="currentColor">${MEL.esc(o.label)}</text></g>`;
  }
  return h+'</svg>';
};

/* Suite de notes sur une portée, en mesures.
   o = {clef, steps:[...], bar, states:[...], labels:[...], cur, W, L, meter} */
MEL.staffSeqSVG=function(o){
  const steps=o.steps,n=steps.length,L=o.L||12,bar=o.bar||n,meter=o.meter!==false&&!!MEL.GLYPHS['timeSig'+bar];
  const W=o.W||Math.round(L*(9.5+n*4.4)),H=Math.round(L*(o.labels?15.2:12.6));
  const c=MEL.CLEFS[o.clef],bottomY=Math.round(L*9),x0=L*0.5,x1=W-L*0.6;
  const lw=f1(Math.max(1,L*0.11)),llw=f1(Math.max(1.2,L*0.16)),st=o.states||[];
  const yOf=s=>bottomY-(s-c.bottom)*L/2;
  let h=`<svg class="mus" viewBox="0 0 ${W} ${H}" role="img" aria-label="${o.ariaLabel||(n+' notes à lire, de gauche à droite')}">`;
  for(let i=0;i<5;i++){const y=bottomY-i*L;h+=`<line class="ln" stroke-width="${lw}" x1="${x0}" x2="${f1(x1)}" y1="${y}" y2="${y}"/>`}
  const vline=(x,w)=>`<rect class="fill" x="${f1(x-w/2)}" y="${bottomY-4*L}" width="${f1(w)}" height="${4*L}"/>`;
  h+=vline(x0,lw);
  h+=vline(x1-L*0.15,L*0.32)+vline(x1-L*0.75,lw);
  h+=o.clef==='sol'?glyph('gClef',x0+L*0.7,bottomY-L,L):glyph('fClef',x0+L*0.7,bottomY-3*L,L);
  if(meter)h+=glyph('timeSig'+bar,x0+L*4.1,bottomY-3*L,L)+glyph('timeSig4',x0+L*4.1,bottomY-L,L);
  const xs=x0+L*(meter?7.4:5.4),xe=x1-L*1.2,slot=(xe-xs)/n;
  for(let k=bar;k<n;k+=bar)h+=vline(xs+slot*k,lw);
  steps.forEach((s,i)=>{
    const nx=xs+slot*(i+0.5),y=yOf(s),top=c.bottom+8,hx=nx-HEAD_W*L/2,ext=L*0.42;
    const cls=st[i]||(i===o.cur?'cur':'');
    h+=`<g class="${cls}">`;
    if(i===o.cur&&!st[i])h+=`<rect class="curbg" x="${f1(nx-slot*0.42)}" y="${f1(L*0.6)}" width="${f1(slot*0.84)}" height="${f1(H-L*1.2)}" rx="${f1(L*0.4)}"/>`;
    for(let k=c.bottom-2;k>=s;k-=2){const yy=yOf(k);h+=`<line class="ln" stroke-width="${llw}" x1="${f1(hx-ext)}" x2="${f1(hx+HEAD_W*L+ext)}" y1="${yy}" y2="${yy}"/>`}
    for(let k=top+2;k<=s;k+=2){const yy=yOf(k);h+=`<line class="ln" stroke-width="${llw}" x1="${f1(hx-ext)}" x2="${f1(hx+HEAD_W*L+ext)}" y1="${yy}" y2="${yy}"/>`}
    h+=glyph('noteheadBlack',hx,y,L);
    const sw=L*0.12,up=s<c.bottom+4;
    h+=up?`<rect class="fill" x="${f1(hx+HEAD_W*L-sw)}" y="${f1(y-3.5*L)}" width="${f1(sw)}" height="${f1(3.5*L-0.17*L)}"/>`
         :`<rect class="fill" x="${f1(hx)}" y="${f1(y+0.17*L)}" width="${f1(sw)}" height="${f1(3.5*L-0.17*L)}"/>`;
    if(o.labels&&o.labels[i]!=null)h+=`<text class="lbl seq" x="${f1(nx)}" y="${f1(bottomY+L*5.1)}" font-size="${f1(L*1.55)}" text-anchor="middle" fill="currentColor">${MEL.esc(o.labels[i])}</text>`;
    h+='</g>';
  });
  return h+'</svg>';
};

/* ---------------------------------------------------------------
   Rythmes — chaque cellule occupe 1 ou 2 temps.
   ev = suite de [type, durée en doubles croches] (n = note, r = silence)
   m  = 'b' (mesure binaire, temps = noire = 4 doubles)
        't' (mesure ternaire 6/8, temps = noire pointée = 6 doubles)
   --------------------------------------------------------------- */
const C=(m,ev,name)=>{const u=m==='t'?6:4,tot=ev.reduce((a,e)=>a+e[1],0),on=[];let p=0;
  ev.forEach(e=>{if(e[0]==='n')on.push(p/u);p+=e[1]});return {m,ev,d:tot/u,on,name}};
MEL.CELLS={
  // binaire
  q:C('b',[['n',4]],'noire'),
  h:C('b',[['n',8]],'blanche'),
  r:C('b',[['r',4]],'soupir'),
  ee:C('b',[['n',2],['n',2]],'2 croches'),
  dq:C('b',[['n',6],['n',2]],'noire pointée + croche'),
  er:C('b',[['n',2],['r',2]],'croche + demi-soupir'),
  re:C('b',[['r',2],['n',2]],'demi-soupir + croche'),
  ssss:C('b',[['n',1],['n',1],['n',1],['n',1]],'4 doubles croches'),
  ess:C('b',[['n',2],['n',1],['n',1]],'croche + 2 doubles'),
  sse:C('b',[['n',1],['n',1],['n',2]],'2 doubles + croche'),
  dh:C('b',[['n',12]],'blanche pointée'),
  w:C('b',[['n',16]],'ronde'),
  ses:C('b',[['n',1],['n',2],['n',1]],'double-croche-double'),
  // ternaire 6/8
  tdq:C('t',[['n',6]],'noire pointée'),
  thd:C('t',[['n',12]],'blanche pointée'),
  tr:C('t',[['r',6]],'soupir pointé'),
  teee:C('t',[['n',2],['n',2],['n',2]],'3 croches'),
  tqe:C('t',[['n',4],['n',2]],'noire + croche'),
  teq:C('t',[['n',2],['n',4]],'croche + noire'),
  tqr:C('t',[['n',4],['r',2]],'noire + demi-soupir'),
  tree:C('t',[['r',2],['n',2],['n',2]],'demi-soupir + 2 croches'),
  tsse:C('t',[['n',1],['n',1],['n',2],['n',2]],'2 doubles + 2 croches'),
  tess:C('t',[['n',2],['n',1],['n',1],['n',2]],'croche + 2 doubles + croche'),
  tees:C('t',[['n',2],['n',2],['n',1],['n',1]],'2 croches + 2 doubles'),
  tdse:C('t',[['n',3],['n',1],['n',2]],'croche pointée + double + croche')
};
/* Niveaux de rythme de chaque variante du jeu (9H, 10H, 11H).
   pool = figures tirées au hasard (une figure répétée sort plus souvent),
   news = au moins une de ces figures dans chaque rythme du niveau. */
const RL={
  n1:{pool:['q','q','q','h','r'],label:'noires, blanches, soupirs'},
  n2:{pool:['q','q','h','r','ee','ee'],label:'+ croches',news:['ee']},
  n3:{pool:['q','h','r','ee','ee','dq','er','re','re'],label:'+ demi-soupirs, noire pointée',news:['dq','er','re']},
  n4:{pool:['q','ee','er','re','ssss','ess','ess','sse','sse','dq'],label:'+ doubles croches',news:['ssss','ess','sse']},
  n4s:{pool:['q','q','h','r','ee','ee','ssss','ssss'],label:'+ 4 doubles croches',news:['ssss']},
  n4x:{pool:['q','ee','er','re','ssss','ess','sse','ses','ses','dq'],label:'+ double-croche-double',news:['ses']},
  t1:{pool:['tdq','tdq','tqe','tqe','teee','teee','teq','tr','thd'],label:'mesure ternaire 6/8'},
  t2:{pool:['tdq','tqe','teee','teq','tqr','tree','tsse','tess','tees','tdse'],label:'6/8 avec doubles croches et demi-soupirs',news:['tsse','tess','tees','tdse','tqr','tree']}
};
MEL.VARIANTS={
  '9h':{name:'9H',title:'9ème Harmos',levels:['n1','n2','n4s']},
  '10h':{name:'10H',title:'10ème Harmos',levels:['n1','n2','n3','n4']},
  '11h':{name:'11H',title:'11ème Harmos',levels:['n1','n2','n3','n4','n4x','t1','t2']}
};
const NEWS={};
/* choisit la variante : <html data-variant="9h"> dans la page, sinon 11H (tout) */
MEL.setVariant=function(v){
  if(!MEL.VARIANTS[v])v='11h';
  MEL.variant=v;MEL.POOL={};MEL.RLEVELS={};
  Object.keys(NEWS).forEach(k=>delete NEWS[k]);
  MEL.VARIANTS[v].levels.forEach((id,i)=>{MEL.POOL[i+1]=RL[id].pool;MEL.RLEVELS[i+1]=RL[id].label;if(RL[id].news)NEWS[i+1]=RL[id].news});
  MEL.RLEVEL_MAX=MEL.VARIANTS[v].levels.length;
};
MEL.setVariant(document.documentElement.dataset.variant);
/* options des listes de niveaux */
MEL.rLevelOptions=sel=>Object.keys(MEL.RLEVELS).map(l=>`<option value="${l}"${+l===+sel?' selected':''}>${l} · ${MEL.RLEVELS[l]}</option>`).join('');
const isRest=k=>MEL.CELLS[k].on.length===0;
MEL.isTernary=cells=>cells.some(k=>MEL.CELLS[k]&&MEL.CELLS[k].m==='t');
/* durée d'un temps en secondes : en 6/8, la croche garde la vitesse de la croche binaire */
MEL.beatSec=(tempo,ternary)=>60/tempo*(ternary?1.5:1);
function fillFrom(level,cells,pos,avoid,nb){
  nb=nb||4;
  while(pos<nb){
    const opts=MEL.POOL[level].filter(k=>{
      const c=MEL.CELLS[k];if(c.d>nb-pos)return false;
      if(c.d===2&&pos%2!==0)return false;            // cellule de 2 temps sur temps fort / début de mesure
      if(isRest(k)&&cells.length&&isRest(cells[cells.length-1]))return false;
      if(isRest(k)&&pos===0)return false;            // pas de silence au tout début
      if(avoid&&k===avoid)return false;
      return true;
    });
    const k=opts.length?MEL.pick(opts):(MEL.POOL[level][0]);avoid=null;
    cells.push(k);pos+=MEL.CELLS[k].d;
  }
  return cells;
}
MEL.onsets=function(cells){const on=[];let pos=0;cells.forEach(k=>{MEL.CELLS[k].on.forEach(o=>on.push(pos+o));pos+=MEL.CELLS[k].d});return on};
/* un rythme d'un niveau donné doit contenir au moins une figure nouvelle de ce niveau */
/* nombre de temps pour n mesures : 4/4 = 4 temps par mesure, 6/8 = 2 temps (noires pointées) */
MEL.levelTernary=level=>MEL.POOL[level].some(k=>MEL.CELLS[k].m==='t');
MEL.barsBeats=(level,bars)=>(bars||1)*(MEL.levelTernary(level)?2:4);
/* ---------------------------------------------------------------
   Rythmes du « Livre de pratique musicale » (9-10-11H), exercices 25 à 30.
   Une voix = mesures séparées par « | », cellules de MEL.CELLS séparées par des espaces.
   Polyrythmies : deux voix (groupe 1, groupe 2) jouées ensemble.
   --------------------------------------------------------------- */
const BOOK_SRC=[
  {ex:25,title:'Rythmes 1',r:[
    ['4/4','q q ee q|ee ee h|q ee q ee|ee ee h'],
    ['4/4','ee q ee q|ee ee ee q|q q ee q|q ee h'],
    ['4/4','w|q ee h|h ee ee|q ee h'],
    ['4/4','dh ee|dh ee|q ee q ee|ee ee h'],
    ['4/4','ee h q|ee h q|ee ee ee q|ee q h'],
    ['4/4','q q q ee|q ee ee ee|q ee q ee|h h'],
    ['4/4','ee ee h|ee ee q ee|q ee ee ee|q ee h'],
    ['4/4','ee q q ee|q ee ee ee|h q ee|ee ee h']]},
  {ex:26,title:'Polyrythmies 1',r:[
    ['4/4','q q q ee|q q q ee|ee ee q ee|q ee q r','q q q q|q q q q|q q q q|q q q r'],
    ['3/4','q ee ee|q ee ee|ee q q|q ee ee|q r r','q q q|q q q|q q q|q q q|q r r'],
    ['C','ee ee q ee|ee ee ee q|q q q q|ee q q r','dh r|dh r|dh r|dh r'],
    ['4/4','q q ee ee|q q ee ee|ee q ee q|ee ee q r','q q h|q q h|h h|q q h']]},
  {ex:27,title:'Rythmes 2',r:[
    ['4/4','q ee q r|ee ee q r|q r q r|ee q q r'],
    ['3/4','q r ee|q r ee|ee ee ee|q r ee|q r r'],
    ['2/4','q q|q re|q q|q re|ee q|q r'],
    ['C','q re q ee|ee q q re|ee ee q r'],
    ['4/4','q q q q|re re re re|q ee q r'],
    ['4/4','ee re q ee|q ee ee re|q ee q r']]},
  {ex:28,title:'Polyrythmies 2',r:[
    ['4/4','q r q ee|q r q ee|q ee q ee|q ee q r','q q q q|q q q q|q r q r|q r q r'],
    ['3/4','q ee ee|q ee ee|ee q ee|q ee ee|ee q r','q r q|q r q|q r q|q r q|q r r'],
    ['C','ee ee q re|ee ee q re|ee q re q|ee ee q r','dh r|dh r|dh r|h h'],
    ['4/4','q re ee ee|q re ee ee|ee q re q|re re q r','q q h|q q h|h h|q q q r']]},
  {ex:29,title:'Rythmes 3',r:[
    ['4/4','ssss q ee q|ssss ee q ee|q ssss q r'],
    ['3/4','q ssss ee|ee q ssss|ssss q ssss|q r r'],
    ['2/4','q re|q re|ssss q|ssss q|re ssss|q r'],
    ['4/4','ssss ssss ee ee|q re re ee|ssss ee q r'],
    ['3/4','ee ee q|ssss ee ssss|q r re|q r r'],
    ['4/4','ee q ssss q|ssss ee q re|ee ssss h']]},
  {ex:30,title:'Polyrythmies 3',r:[
    ['4/4','q ee q ssss|q q q q|q ssss q ee|q ee q r','q q q q|q ee q ssss|q q q q|q ssss q r'],
    ['3/4','q ee ee|q ssss ee|q r ssss|q ee ee|q r r','q ssss q|q r q|q r q|q r ssss|q r r'],
    ['C','ee ee q re|ssss ee q re|ssss q re q|ee q q r','dh ee|dh ee|dh ee|h h'],
    ['4/4','q re ssss ee|q re ssss ee|ee q re q|re re q r','q q q ee|q q q ee|h h|q q q r']]}
];
MEL.BOOK=[];
BOOK_SRC.forEach(e=>e.r.forEach((r,i)=>{
  const sig=r[0],bar=sig==='C'?4:+sig.split('/')[0];
  const voices=r.slice(1).map(v=>{
    // contrôle : chaque mesure est complète
    v.split('|').forEach((m,j)=>{const d=m.trim().split(/\s+/).reduce((a,k)=>a+(MEL.CELLS[k]?MEL.CELLS[k].d:NaN),0);
      if(d!==bar)console.warn('Livre : mesure incomplète',e.ex,i+1,j+1,d)});
    return v.split('|').map(m=>m.trim().split(/\s+/));          // mesures
  });
  MEL.BOOK.push({src:e.ex+'.'+(i+1),sig,bar,measures:voices,voices:voices.map(v=>v.flat()),poly:voices.length>1,
    nb:voices[0].length*bar});
}));
/* Exercices numérotés de 1 à 32 par ordre de difficulté (le même numéro partout : jeu et document à imprimer).
   Étapes : croches → soupirs → polyrythmies → demi-soupirs → 4 doubles croches (sans, puis avec demi-soupirs)
   → polyrythmies avec doubles croches ; dans une étape : 4/4, 3/4, puis 2/4, du moins au plus dense. */
(function(){
  const stage=p=>{
    const f=new Set(p.voices.flat()),re=f.has('re')||f.has('er')||f.has('dq'),ss=f.has('ssss')||f.has('ess')||f.has('sse')||f.has('ses');
    if(ss)return p.poly?(re?8:7):(re?6:5);
    if(re)return p.poly?4:3.5;
    if(p.poly)return 2;
    return f.has('r')?1:0;
  };
  const sigR=p=>p.bar===2?2:p.bar===3?1:0,dens=p=>MEL.onsets(p.voices[0]).length/p.nb;
  MEL.BOOK.map(p=>({p,k:[stage(p),sigR(p),dens(p)]}))
    .sort((a,b)=>a.k[0]-b.k[0]||a.k[1]-b.k[1]||a.k[2]-b.k[2])
    .forEach((x,i)=>{x.p.num=i+1;x.p.stage=x.k[0]});
  MEL.BOOK.sort((a,b)=>a.num-b.num);
})();
/* figures permises dans une variante : celles de ses niveaux binaires, plus ronde et blanche pointée */
function variantFigures(v){
  const ok=new Set(['w','dh']);
  (MEL.VARIANTS[v]||MEL.VARIANTS['11h']).levels.forEach(id=>{if(!RL[id].pool.some(k=>MEL.CELLS[k].m==='t'))RL[id].pool.forEach(k=>ok.add(k))});
  return ok;
}
/* page du site musique-en-ligne.ch où se trouve la version individuelle d'un jeu du mode classe */
MEL.SITE_SOLO={notes:'lecture-de-notes/',rythme:'developpement-auditif/dictee-rythmique/',tape:'rythme/'};
MEL.siteSoloPage=(game,v)=>{v=v||MEL.variant;return MEL.SITE_SOLO[game]&&/^(9|10|11)h$/.test(v)?'/'+v+'/'+MEL.SITE_SOLO[game]:''};
MEL.exAllowed=(p,v)=>{const ok=variantFigures(v||MEL.variant);return p.voices.flat().every(k=>ok.has(k))};
/* exercices de la variante en cours */
MEL.exercises=()=>MEL.BOOK.filter(p=>MEL.exAllowed(p));
MEL.exercise=num=>MEL.BOOK.find(p=>p.num===+num)||null;
MEL.exLabel=p=>`Exercice ${p.num}`;
MEL.exInfo=p=>`${p.sig==='C'?'4/4':p.sig} · ${p.measures[0].length} mesures${p.poly?' · 2 groupes':''}`;
MEL.exOptions=sel=>MEL.exercises().map(p=>`<option value="${p.num}"${+sel===p.num?' selected':''}>${MEL.exLabel(p)} · ${MEL.exInfo(p)}</option>`).join('');
/* l'exercice qui vient k places après num dans la variante (on recommence au début après le dernier) */
MEL.exAfter=(num,k)=>{const l=MEL.exercises();if(!l.length)return null;let i=l.findIndex(p=>p.num===+num);if(i<0)i=0;return l[(i+(k||0))%l.length]};
/* rythme complet d'un exercice : {cells, cells2?, bar, sig, nb, num} */
MEL.exRhythm=function(num){
  const p=MEL.exercise(num);if(!p)return null;
  const r={cells:p.voices[0],bar:p.bar,sig:p.sig,nb:p.nb,num:p.num};
  if(p.poly)r.cells2=p.voices[1];
  return r;
};
/* dictée sur un exercice : on joue une de ses mesures (deux en 2/4) ;
   les autres réponses sont d'autres mesures de l'exercice, sinon d'autres exercices de même chiffrage */
MEL.exChoices=function(num,n){
  const p=MEL.exercise(num);if(!p)return null;
  const per=p.bar===2?2:1,key=c=>MEL.onsets(c).join(','),sigK=s=>s==='C'?'4/4':s;
  const segs=q=>{const out=[];q.measures.forEach(v=>{for(let i=0;i+per<=v.length;i+=per)out.push(v.slice(i,i+per).flat())});return out};
  const own=[],seen=new Set();
  MEL.shuffle(segs(p)).forEach(c=>{const k=key(c);if(k&&!seen.has(k)){seen.add(k);own.push(c)}});
  if(!own.length)return null;
  const answer=own[0],options=own.slice(0,n);
  // d'abord des mesures avec les mêmes figures, puis celles des exercices plus faciles (jamais plus difficiles)
  const figs=new Set(['q','h','r',...p.voices.flat()]),pool=MEL.shuffle(MEL.exercises().filter(q=>q!==p&&sigK(q.sig)===sigK(p.sig)).flatMap(q=>segs(q).map(c=>({c,q}))));
  const tiers=[x=>x.c.every(k=>figs.has(k)),x=>x.q.num<p.num];
  for(const t of tiers)for(const x of pool){if(options.length>=n)break;if(!t(x))continue;const k=key(x.c);if(k&&!seen.has(k)){seen.add(k);options.push(x.c)}}
  if(options.length<2)return null;
  const sh=MEL.shuffle(options);
  return {options:sh,ans:sh.indexOf(answer),bar:p.bar,sig:p.sig,nb:p.bar*per,num:p.num};
};
/* décompte : une mesure (deux pour les mesures à 2 temps) */
MEL.countIn=bar=>bar===3?3:4;
MEL.genPattern=function(level,prevSig,nb){
  let cells,tries=0;const need=NEWS[level];
  do{cells=fillFrom(level,[],0,null,nb);tries++}
  while((MEL.onsets(cells).length<2||cells.join(',')===prevSig||(need&&tries<40&&!cells.some(k=>need.includes(k))))&&tries<80);
  return cells;
};
/* n rythmes différents (pour la dictée) : variantes proches du premier */
MEL.genChoices=function(level,n){
  const base=MEL.genPattern(level);const out=[base];const sigs=new Set([MEL.onsets(base).join(',')]);
  let tries=0;
  while(out.length<n&&tries<400){
    tries++;
    let v;
    if(tries<250){
      const src=MEL.pick(out);let k=MEL.rand(src.length),pos=0;
      for(let i=0;i<k;i++)pos+=MEL.CELLS[src[i]].d;
      v=fillFrom(level,src.slice(0,k),pos,src[k]);
    }else v=MEL.genPattern(level);
    const sig=MEL.onsets(v).join(',');
    if(MEL.onsets(v).length<1||sigs.has(sig))continue;
    sigs.add(sig);out.push(v);
  }
  return out;
};

/* Dessin d'un rythme de 4 temps sur une ligne (percussion) :
   une mesure de 4/4, ou deux mesures de 6/8.
   o = {W,H,L,timeSig,states:[...par attaque],playhead,taps,idPrefix}
   Renvoie {html, x(temps)} */
MEL.rhythmSVG=function(cells,o){
  o=o||{};
  const tern=o.ternary!=null?o.ternary:MEL.isTernary(cells),U=tern?6:4,NB=o.beats||4,ob=o.oBase||0;
  const BAR=o.bar||(tern?2:4),sig=o.sig||(tern?'6/8':'4/4');   // temps par mesure, chiffrage
  const L=o.L||12,W=o.W||600,H=o.H||Math.round(L*10);
  const Ly=Math.round(H*(o.labels?0.5:0.62)),x0=o.timeSig===false?L*1.2:L*4.6,xEnd=W-L*1.2;
  const nbar=Math.max(0,Math.ceil(NB/BAR)-1);               // barres de mesure intérieures
  const bw=(xEnd-x0-L*(1.6+1.4*nbar))/NB;
  const xb=b=>x0+L*0.9+b*bw+L*1.4*Math.min(nbar,Math.floor(b/BAR+1e-6));   // centre de la tête au temps b
  const lw=f1(Math.max(1,L*0.11)),sw=L*0.12,stemH=3.4*L,bh=L*0.48,bgap=L*0.78;
  const st=o.states||[];
  let h=`<svg class="mus" viewBox="0 0 ${W} ${H}" role="img" aria-label="${o.ariaLabel||'Rythme'}">`;
  h+=`<line class="ln" stroke-width="${lw}" x1="${f1(L*0.4)}" x2="${f1(xEnd)}" y1="${Ly}" y2="${Ly}"/>`;
  if(o.final===false){
    h+=`<line class="ln" stroke-width="${lw}" x1="${f1(xEnd-L*0.15)}" x2="${f1(xEnd-L*0.15)}" y1="${Ly-L*1.6}" y2="${Ly+L*1.6}"/>`;
  }else{
    h+=`<line class="ln" stroke-width="${lw}" x1="${f1(xEnd-L*0.55)}" x2="${f1(xEnd-L*0.55)}" y1="${Ly-L*1.6}" y2="${Ly+L*1.6}"/>`;
    h+=`<rect class="fill" x="${f1(xEnd-L*0.3)}" y="${Ly-L*1.6}" width="${f1(L*0.3)}" height="${f1(L*3.2)}"/>`;
  }
  for(let k=BAR;k<NB;k+=BAR){const bx=f1(xb(k)-L*1.0);h+=`<line class="ln" stroke-width="${lw}" x1="${bx}" x2="${bx}" y1="${Ly-L*1.6}" y2="${Ly+L*1.6}"/>`}
  if(o.timeSig!==false){
    if(sig==='C')h+=glyph('timeSigCommon',L*1.5,Ly,L);
    else{const [nu,de]=sig.split('/');h+=glyph('timeSig'+nu,L*1.5,Ly-L*1.12,L)+glyph('timeSig'+de,L*1.5,Ly+L*1.12,L)}
  }
  const head=(x,len)=>len>=16?glyph('noteheadWhole',x-0.845*L,Ly,L):glyph(len>=8?'noteheadHalf':'noteheadBlack',x-HEAD_W*L/2,Ly,L);
  const stemX=x=>x+HEAD_W*L/2-sw;
  const stem=x=>`<rect class="fill" x="${f1(stemX(x))}" y="${f1(Ly-stemH)}" width="${f1(sw)}" height="${f1(stemH-0.17*L)}"/>`;
  const beam=(xa,xb2,level)=>`<rect class="fill" x="${f1(xa)}" y="${f1(Ly-stemH+level*bgap)}" width="${f1(Math.max(sw,xb2-xa))}" height="${f1(bh)}"/>`;
  const dot=x=>glyph('augmentationDot',x+HEAD_W*L/2+L*0.35,Ly-L*0.5,L);
  const restG={1:'rest16th',2:'rest8th',4:'restQuarter',6:'restQuarter'};
  let pos=0,oi=ob;const noteX=[];
  const g=(inner,i)=>`<g class="${st[i]||''}" data-o="${i}">${inner}</g>`;
  cells.forEach(k=>{
    const cell=MEL.CELLS[k];let off=0;
    // groupes de notes brèves consécutives (< noire) : ligature ; note brève isolée : crochet
    const items=cell.ev.map(e=>{const it={t:e[0],len:e[1],x:xb(pos+off/U)};off+=e[1];return it});
    const groups=[];let cur=[];
    items.forEach(it=>{if(it.t==='n'&&it.len<4)cur.push(it);else{if(cur.length)groups.push(cur);cur=[]}});
    if(cur.length)groups.push(cur);
    const grouped=new Set();groups.forEach(gp=>{if(gp.length>1)gp.forEach(it=>grouped.add(it))});
    items.forEach(it=>{
      const x=it.x;
      if(it.t==='r'){
        h+=glyph(restG[it.len]||'restQuarter',x-L*0.5,Ly,L)+(it.len===6?glyph('augmentationDot',x+L*0.75,Ly-L*0.5,L):'');
        return;
      }
      let inner=head(x,it.len)+(it.len<16?stem(x):'');
      if([3,6,12].includes(it.len))inner+=dot(x);
      if(it.len<4&&!grouped.has(it))inner+=glyph(it.len===1?'flag16thUp':'flag8thUp',stemX(x),Ly-stemH,L);
      noteX.push(x);h+=g(inner,oi++);
    });
    groups.filter(gp=>gp.length>1).forEach(gp=>{
      const xs=gp.map(it=>stemX(it.x));
      h+=beam(xs[0],xs[xs.length-1]+sw,0);
      // 2e ligature pour les doubles croches (et demi-ligature si la double est seule)
      gp.forEach((it,i)=>{
        if(it.len!==1)return;
        const nxt=gp[i+1],prv=gp[i-1];
        if(nxt&&nxt.len===1)h+=beam(xs[i],xs[i+1]+sw,1);
        else if(!(prv&&prv.len===1)){
          const stub=L*1.0;
          if(nxt)h+=beam(xs[i],xs[i]+stub,1);        // double suivie d'une note plus longue : vers la droite
          else h+=beam(xs[i]+sw-stub,xs[i]+sw,1);    // double finale : vers la gauche
        }
      });
    });
    pos+=cell.d;
  });
  // texte sous chaque note (ex. pourcentage de réussite), sur deux rangs si les notes sont serrées
  if(o.labels){let row=0;noteX.forEach((x,i)=>{const t=o.labels[ob+i];if(t==null)return;
    row=i&&x-noteX[i-1]<L*4.2?1-row:0;
    h+=`<g class="${st[ob+i]||''}"><text class="lbl" x="${f1(x)}" y="${f1(Ly+L*(3.0+row*1.5))}" font-size="${f1(L*1.15)}" text-anchor="middle" fill="currentColor">${MEL.esc(t)}</text></g>`})}
  if(o.taps){
    o.taps.forEach(t=>{const x=f1(xb(t.b));h+=`<line class="tapmark" x1="${x}" x2="${x}" y1="${f1(Ly+L*2)}" y2="${f1(Ly+L*3)}" stroke="${t.ok?'var(--color-accent)':'var(--color-error)'}"/>`});
  }
  if(o.cursor)h+=`<circle class="tcirc" data-circ cx="0" cy="${f1(Ly-L*0.15)}" r="${f1(L*1.55)}" visibility="hidden"/>`;
  if(o.playhead||o.cursor)h+=`<line class="ph" ${o.idPrefix?`id="${o.idPrefix}Ph"`:''} data-ph x1="0" x2="0" y1="${f1(Ly-L*4.4)}" y2="${f1(Ly+L*2)}" visibility="hidden"/>`;
  return {html:h+'</svg>',x:xb,noteX};
};

/* Rythme de plusieurs mesures, sur une ou plusieurs lignes (au moins deux mesures par ligne,
   sauf si le rythme n'en a qu'une). cells = une voix (liste de cellules) ou plusieurs voix
   ([[...],[...]], polyrythmie : les voix sont superposées ligne par ligne).
   o = {W, H, L, bar, sig, states, labels, taps, cursor, vlabels, cls}
   W = largeur de la ligne la plus longue ; les autres lignes gardent le même espacement.
   Les attaques sont numérotées à la suite sur toutes les voix (states, labels) ;
   les frappes (taps, en temps depuis le début) concernent la première voix.
   Renvoie {html, lines:[{start,beats,x}], nb, voices:[{on,base}]}. */
MEL.rhythmLines=function(cells,o){
  o=o||{};
  const voices=Array.isArray(cells[0])?cells:[cells];
  const tern=MEL.isTernary(voices[0]),BAR=o.bar||(tern?2:4),L=o.L||12;
  const nb=voices[0].reduce((a,k)=>a+MEL.CELLS[k].d,0),nm=Math.ceil(nb/BAR-1e-6);
  // mesures par ligne : tout sur une ligne jusqu'à 12 temps (6 en 6/8), sinon des lignes équilibrées
  const dense=voices.some(v=>v.some(k=>MEL.CELLS[k].ev.some(e=>e[1]<2)));   // doubles croches : plus de place
  const maxB=tern?(dense?4:6):(dense?(BAR===3?9:8):12);let mpl=nm;
  if(nb>maxB){const nl=Math.ceil(nm/Math.max(1,Math.floor(maxB/BAR)));mpl=Math.ceil(nm/nl)}
  const lines=[];for(let m=0;m<nm;m+=mpl)lines.push({start:m*BAR,beats:Math.min(mpl*BAR,nb-m*BAR)});
  // découpe de chaque voix selon les lignes
  const vinfo=[];let base=0;
  voices.forEach(vc=>{
    const parts=lines.map(()=>({cells:[],ob:0}));let pos=0,ob=base,li=0;
    vc.forEach(k=>{
      while(li<lines.length-1&&pos>=lines[li+1].start-1e-6)li++;
      if(!parts[li].cells.length)parts[li].ob=ob;
      parts[li].cells.push(k);pos+=MEL.CELLS[k].d;ob+=MEL.CELLS[k].on.length;
    });
    vinfo.push({parts,on:MEL.onsets(vc),base});base=ob;
  });
  // même espacement par temps sur toutes les lignes
  const over=(i,beats)=>(i===0&&o.timeSig!==false?L*4.6:L*1.2)+L*1.2+L*(1.6+1.4*Math.max(0,Math.ceil(beats/BAR)-1));
  const ref=lines.reduce((a,ln,i)=>ln.beats>a.beats?{beats:ln.beats,i}:a,{beats:0,i:0});
  const bw=((o.W||600)-over(ref.i,ref.beats))/ref.beats;
  const Ws=lines.map((ln,i)=>Math.round(over(i,ln.beats)+ln.beats*bw)),Wmax=Math.max(...Ws);
  const multi=voices.length>1;
  let html=`<div class="rlines${multi?' poly':''}${o.cls?' '+o.cls:''}" data-n="${lines.length*voices.length}">`;
  lines.forEach((ln,i)=>{
    const first=i===0,last=i===lines.length-1;
    if(multi)html+='<div class="rsys">';
    vinfo.forEach((vi,v)=>{
      const part=vi.parts[i];
      const taps=v===(o.tapsVoice||0)&&o.taps?o.taps.filter(t=>t.b>=ln.start-0.5&&(last||t.b<ln.start+ln.beats-0.5)).map(t=>({b:t.b-ln.start,ok:t.ok})):null;
      const r=MEL.rhythmSVG(part.cells,{W:Ws[i],H:o.H,L,ternary:tern,beats:ln.beats,bar:BAR,sig:o.sig,timeSig:o.timeSig===false?false:first,final:last,
        oBase:part.ob,states:o.states,labels:o.labels,taps,cursor:o.cursor,ariaLabel:(o.ariaLabel||'Rythme')+(multi?` (groupe ${v+1})`:'')+(lines.length>1?` (ligne ${i+1})`:'')});
      ln.x=r.x;
      const lab=multi&&o.vlabels!==false?`<span class="vlab">${(o.vlabels||['G1','G2'])[v]||''}</span>`:'';
      const fc=o.focus==null||!multi?'':v===o.focus?' me':' dim';
      html+=`<div class="rline${fc}" data-line="${i}" data-v="${v}" style="--w:${(Ws[i]/Wmax).toFixed(4)}">${lab}${r.html}</div>`;
    });
    if(multi)html+='</div>';
  });
  return {html:html+'</div>',lines,nb,voices:vinfo.map(v=>({on:v.on,base:v.base}))};
};
/* Trait d'avancement et cercle autour de la note en cours, dans chaque voix
   (beat = temps depuis le début, null = rien). */
MEL.rhythmCursor=function(root,view,on,beat){
  if(!root)return;
  root.querySelectorAll('g.cur').forEach(g=>g.classList.remove('cur'));
  const voices=view.voices||[{on,base:0}];
  voices.forEach((vc,v)=>{
    let k=-1;if(beat!=null)vc.on.forEach((o,i)=>{if(beat>=o-0.12)k=i});
    view.lines.forEach((ln,i)=>{
      const svg=root.querySelector(`[data-line="${i}"][data-v="${v}"] svg`);if(!svg)return;
      const ph=svg.querySelector('[data-ph]'),ci=svg.querySelector('[data-circ]');
      const inLine=beat!=null&&beat>=ln.start&&(beat<ln.start+ln.beats||i===view.lines.length-1&&beat<=view.nb);
      if(ph){if(inLine){const x=ln.x(beat-ln.start);ph.setAttribute('x1',x);ph.setAttribute('x2',x);ph.setAttribute('visibility','visible')}else ph.setAttribute('visibility','hidden')}
      if(ci){
        const o=k>=0?vc.on[k]:null;
        if(o!=null&&inLine&&o>=ln.start&&o<ln.start+ln.beats){ci.setAttribute('cx',ln.x(o-ln.start));ci.setAttribute('visibility','visible')}
        else ci.setAttribute('visibility','hidden');
      }
    });
    if(k>=0&&beat!=null){const g=root.querySelector(`g[data-o="${vc.base+k}"]`);if(g)g.classList.add('cur')}
  });
};

/* ---------------------------------------------------------------
   Mode classe : appel au serveur (POST JSON), délai maximum 6 s
   --------------------------------------------------------------- */
/* dossier jeux/solfege/ vu depuis la page (data-root), pour l'API et la page des élèves */
MEL.root=document.documentElement.dataset.root||'../';
MEL.apiUrl=MEL.root+'api/';
/* Horloge commune : chaque réponse du serveur porte son heure (now, en ms).
   On garde l'échantillon au plus court aller-retour parmi les derniers :
   décalage = heure serveur − heure locale (performance.now). */
const clk=[];
MEL.clock={offset:null,rtt:null,
  sample(t0,t1,now){
    if(typeof now!=='number')return;
    clk.push({rtt:t1-t0,off:now-(t0+t1)/2});if(clk.length>20)clk.shift();
    const best=clk.reduce((a,b)=>b.rtt<a.rtt?b:a);MEL.clock.offset=best.off;MEL.clock.rtt=best.rtt;
  },
  toLocal(serverMs){return serverMs-(MEL.clock.offset||0)},
  toServer(localMs){return localMs+(MEL.clock.offset||0)}
};
let apiRaw=async function(payload){
  const ctl=window.AbortController?new AbortController():null;
  const to=setTimeout(()=>ctl&&ctl.abort(),6000);
  try{
    const r=await fetch(MEL.apiUrl,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload),cache:'no-store',signal:ctl?ctl.signal:undefined});
    let j=null;try{j=await r.json()}catch(e){}
    if(!j)j={ok:false,error:'Réponse du serveur illisible ('+r.status+')'};
    j.status=r.status;
    return j;
  }catch(e){return {ok:false,error:'Connexion perdue…',network:true,status:0}}
  finally{clearTimeout(to)}
};
MEL.api=async function(payload){
  const t0=performance.now(),r=await apiRaw(payload),t1=performance.now();
  if(r&&r.ok)MEL.clock.sample(t0,t1,r.now);
  return r;
};
/* Aperçu (?demo=1 dans une page d'aperçu) : le serveur est simulé par la page parente */
MEL.demo=params.get('demo')==='1'&&window.parent!==window;
if(MEL.demo){
  let seq=0;const pending={};
  window.addEventListener('message',e=>{
    const d=e.data;if(d&&d.type==='mel-demo-api-res'&&pending[d.id]){pending[d.id](d.res);delete pending[d.id]}
  });
  apiRaw=function(payload){return new Promise(res=>{
    const id=++seq;pending[id]=res;
    parent.postMessage({type:'mel-demo-api',id,payload},'*');
    setTimeout(()=>{if(pending[id]){delete pending[id];res({ok:false,error:'Connexion perdue…',network:true,status:0})}},6000);
  })};
}
/* Garder l'écran allumé (tablettes, TBI) */
MEL.keepAwake=function(){
  if(!('wakeLock' in navigator))return;
  let lock=null;
  const req=()=>{navigator.wakeLock.request('screen').then(l=>{lock=l}).catch(()=>{})};
  req();document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&(!lock||lock.released))req()});
};
/* ---------------------------------------------------------------
   Rythme à taper : évaluation des frappes (même calcul que le serveur).
   on = attaques attendues (en temps), beatMs = durée d'un temps,
   taps = frappes en ms depuis le début de la mesure.
   Un décalage constant (latence de l'appareil, des haut-parleurs) jusqu'à
   ±250 ms est compensé : seules la régularité et la justesse comptent.
   --------------------------------------------------------------- */
MEL.scoreTaps=function(on,beatMs,taps,nb){
  nb=nb||4;
  const n=on.length,exp=on.map(o=>o*beatMs);
  let gap=1;for(let i=1;i<n;i++)gap=Math.min(gap,on[i]-on[i-1]);
  const okTol=Math.min(160,0.45*gap*beatMs,0.2*beatMs+40),goodTol=okTol*0.5;
  const T=taps.filter(t=>t>-0.6*beatMs&&t<(nb+0.6)*beatMs).sort((a,b)=>a-b).slice(0,96);
  const shifts=[0];T.forEach(t=>exp.forEach(e=>{if(Math.abs(t-e)<=250)shifts.push(t-e)}));
  let best=null;
  shifts.forEach(sh=>{
    const used=new Array(T.length).fill(false);let pts=0;const st=[];
    exp.forEach(e=>{
      let bi=-1,bd=1e9;T.forEach((t,i)=>{const d=Math.abs(t-sh-e);if(!used[i]&&d<bd){bd=d;bi=i}});
      if(bi>=0&&bd<=okTol){used[bi]=true;if(bd<=goodTol){pts+=1;st.push('good')}else{pts+=0.6;st.push('okay')}}
      else st.push('miss');
    });
    const extras=used.filter(u=>!u).length,score=pts-0.5*extras;
    if(!best||score>best.score+1e-9||(Math.abs(score-best.score)<1e-9&&Math.abs(sh)<Math.abs(best.sh)))best={score,sh,st,used,extras};
  });
  const acc=n?Math.max(0,Math.min(1,best.score/n)):0;
  return {acc,st:best.st,shift:Math.round(best.sh),extras:best.extras,
    marks:T.map((t,i)=>({b:Math.round((t-best.sh)/beatMs*1000)/1000,ok:best.used[i]}))};
};
MEL.shuffle=function(a){for(let i=a.length-1;i>0;i--){const j=MEL.rand(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};

/* Lecture audio d'un rythme : décompte + (métronome) + attaques.
   Renvoie les temps AudioContext. */
MEL.playRhythm=function(onsets,tempo,opt){
  opt=opt||{};
  const c=MEL.audio();if(!c)return null;
  const beat=MEL.beatSec(tempo,opt.ternary),t0=opt.at!=null?opt.at:c.currentTime+0.15,count=opt.countIn==null?4:opt.countIn,start=t0+count*beat;
  const per=opt.bar||(opt.ternary?2:4);
  for(let i=0;i<count;i++)MEL.click(t0+i*beat,i%per===0);
  const nb=opt.beats||4;
  if(opt.metro)for(let i=0;i<nb;i++)MEL.click(start+i*beat,i%per===0);
  if(opt.sound!==false)onsets.forEach(o=>MEL.wood(start+o*beat));
  if(opt.other)opt.other.forEach(o=>MEL.block(start+o*beat));   // autre voix d'une polyrythmie
  return {t0,start,beat,end:start+nb*beat};
};
})();
