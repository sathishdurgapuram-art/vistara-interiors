export type SceneId =
  | "opening"
  | "land"
  | "construction"
  | "interiors"
  | "completed"
  | "finale";

export type SceneRange = {
  id: SceneId;
  start: number;
  end: number;
};

export type StoryTextBlock = {
  id: string;
  scene: SceneId;
  /** Local progress within the scene when text begins appearing */
  appearAt: number;
  /** Local progress when text begins fading out */
  fadeAt: number;
  title: string[];
  secondary?: string;
  supporting?: string;
};

export type CameraKeyframe = {
  progress: number;
  position: [number, number, number];
  target: [number, number, number];
  fov?: number;
};

export type StoryConfig = {
  /** Total scroll height in viewport multiples */
  scrollLengthVh: number;
  scenes: SceneRange[];
  texts: StoryTextBlock[];
  camera: CameraKeyframe[];
};

export type StoryProgressState = {
  /** Global 0–1 scroll progress through the story */
  progress: number;
  sceneId: SceneId;
  /** Local 0–1 progress within the active scene */
  sceneProgress: number;
  isMobile: boolean;
  reducedMotion: boolean;
};
