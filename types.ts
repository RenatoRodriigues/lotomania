
export type Sequence = number[];

export interface AppState {
  history: Sequence[];
  currentSelection: number[];
  prediction: number[];
  eliminated: number[];
  hits: number;
  isPredicting: boolean;
  showClearModal: boolean;
}

export enum ButtonType {
  DEFAULT = 'default',
  SELECTED = 'selected', // Orange
  PREDICTED = 'predicted', // Green
  ELIMINATED = 'eliminated', // Red
}
