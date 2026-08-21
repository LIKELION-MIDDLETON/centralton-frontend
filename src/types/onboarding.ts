export type InitialPhotoStage =
  | 'ready'
  | 'captured'
  | 'uploading'
  | 'waitingForPhotoAnalysis'
  | 'analyzing'
  | 'recommending'
  | 'error';
