import type { ComponentType } from 'react';

export type DesignCategory =
  | 'Shaders & WebGL'
  | '3D & Spatial'
  | 'Physics & Cursor'
  | 'Scroll & Masks';

export type PreviewMotif =
  | 'liquid-split'
  | 'flythrough-grid'
  | 'physics-crosses'
  | 'particle-bear'
  | 'genie-cards'
  | 'product-can'
  | 'hyperspace-rings'
  | 'clip-mask'
  | 'cylinder-arc'
  | 'agentic-cursors'
  | 'action-spiral'
  | 'dynamic-hand'
  | 'infinite-gallery'
  | 'zero-gravity'
  | 'environment-3d'
  | 'ink-paper'
  | 'endless-road'
  | 'editorial-default';

export interface DesignSourceFile {
  filename: string;
  language: 'tsx' | 'ts' | 'css' | 'glsl';
  code: string;
}

export interface DesignEntry {
  id: string;
  issueNumber: string;
  title: string;
  subtitle: string;
  category: DesignCategory;
  issue: string;
  inspiration: string;
  accentColor: string;
  cardBg: string;
  cardInk: string;
  surfaceBg: 'dark' | 'light';
  previewMotif: PreviewMotif;
  tags: string[];
  dependencies: string[];
  interactionHint: string;
  loadComponent: () => Promise<{ default: ComponentType }>;
  loadSources: () => Promise<DesignSourceFile[]>;
}
