// Public API report for @linearbits/plugin-sdk. Generated; do not edit by hand.
// Regenerate with: node scripts/check-plugin-sdk-api.mjs --update

// --- context.d.ts ---
import { type ReactNode } from 'react';
import type { ExtensionWorkspaceContext } from './types.js';
export declare const DEFAULT_EXTENSION_CONTEXT: ExtensionWorkspaceContext;
/** Rendered by Linear Pad around extension subtrees to supply live workspace context. */
export declare function ExtensionContextProvider({ context, children, }: {
    context: ExtensionWorkspaceContext;
    children?: ReactNode;
}): import("react").FunctionComponentElement<import("react").ProviderProps<ExtensionWorkspaceContext | null>>;
/**
 * Reactive workspace context for extension panels, studio actions, and pages.
 * Reads from `ExtensionContextProvider` when mounted, falling back to `host.context`.
 */
export declare function useExtensionContext(): ExtensionWorkspaceContext;

// --- contract.d.ts ---
import type { ExtensionEventType } from './types.js';
/**
 * The host contract version this SDK describes. It changes only when an
 * existing field, event payload, or behavior is removed or altered. Additions
 * keep the same version.
 */
export declare const HOST_API_VERSION = 1;
/** Pack `apiVersion` values this host can load. */
export declare const SUPPORTED_API_VERSIONS: readonly number[];
export declare const EXTENSION_EVENT_TYPES: readonly ExtensionEventType[];
export declare function isExtensionEventType(value: unknown): value is ExtensionEventType;

// --- contributions.d.ts ---
import type { ExtensionCommandSpec, ExtensionNavItemSpec, ExtensionSearchProviderSpec, ExtensionShortcutSpec, ExtensionStudioActionSpec, LanguageAdapterSpec, LinearPadPluginPack, ValidationResult } from './types.js';
export declare function defineExtensionNavItem(spec: ExtensionNavItemSpec): ExtensionNavItemSpec;
export declare function defineExtensionCommand(spec: ExtensionCommandSpec): ExtensionCommandSpec;
export declare function defineExtensionSearchProvider(spec: ExtensionSearchProviderSpec): ExtensionSearchProviderSpec;
export declare function defineExtensionStudioAction(spec: ExtensionStudioActionSpec): ExtensionStudioActionSpec;
export declare function defineExtensionShortcut(spec: ExtensionShortcutSpec): ExtensionShortcutSpec;
export declare function validateExtensionNavItem(spec: ExtensionNavItemSpec): ValidationResult;
export declare function validateExtensionCommand(spec: ExtensionCommandSpec): ValidationResult;
export declare function validateExtensionSearchProvider(spec: ExtensionSearchProviderSpec): ValidationResult;
export declare function validateExtensionStudioAction(spec: ExtensionStudioActionSpec): ValidationResult;
export declare function validateExtensionShortcut(spec: ExtensionShortcutSpec): ValidationResult;
export declare function validateLanguageAdapterExtras(spec: LanguageAdapterSpec, errors: string[]): void;
export declare function validatePluginPackContributions(pack: LinearPadPluginPack, errors: string[]): void;

// --- course-practice.d.ts ---
import type { PackLessonBook } from './lessonBook.js';
import { type LessonFigure } from './courseLessonDoodles.js';
import type { PackCurriculum, PackProblem } from './packCurriculum.js';
import type { ProblemAnimationExtensionSpec } from './types.js';
export interface PracticeExample {
    stdin: string;
    stdout: string;
}
export interface PracticeFrame {
    label: string;
    explanation: string;
    rows: readonly (readonly [label: string, values: readonly (number | string)[]])[];
}
export interface CoursePractice {
    topicId: string;
    meta: ProblemAnimationExtensionSpec['meta'];
    statement: string;
    sample: PracticeExample;
    trace: readonly PracticeFrame[];
    similar: readonly string[];
    lessonId?: string;
}
export interface PracticeReference {
    code: string;
    cases: readonly PracticeExample[];
}
export declare function coursePracticeAnimations(exercises: readonly CoursePractice[]): ProblemAnimationExtensionSpec[];
export declare function withCoursePractice(curriculum: PackCurriculum, exercises: readonly CoursePractice[], references: Readonly<Record<string, PracticeReference>>, language: NonNullable<PackProblem['solutions']>[number]['language'], notebooks?: Readonly<Record<string, LessonFigure>>): PackCurriculum;
/** Per-lesson study-row extras a course authors outside its notebooks: Animate and Games. */
export type CourseLessonStudy = Pick<PackLessonBook, 'animation' | 'game'>;
/** Adds each lesson's Animate scene and Dojo game to its book; every key must name a lesson. */
export declare function withCourseLessonStudy(curriculum: PackCurriculum, study: Readonly<Record<string, CourseLessonStudy>>): PackCurriculum;

// --- course-toolkit.d.ts ---
export * from './courseToolkit.js';

// --- courseAuthoring.d.ts ---
import type { PackLessonBook } from './lessonBook.js';
import type { PackLessonBlock } from './packCurriculum.js';
type Mutable<T> = T extends object ? {
    -readonly [K in keyof T]: Mutable<T[K]>;
} : T;
export type AuthoredLessonBlock = Mutable<PackLessonBlock>;
export interface AuthoredLesson {
    id: string;
    title: string;
    summary?: string;
    estimatedMinutes?: number;
    tags?: string[];
    blocks: AuthoredLessonBlock[];
}
export interface AuthoredCourseItem {
    id: string;
    kind: 'reading' | 'quiz';
    title?: string;
    summary?: string;
    estimatedMinutes?: number;
    prereqs?: string[];
    curriculumRole?: 'core' | 'assessment' | 'reference';
    requiredForCompletion?: boolean;
    skillIds?: string[];
    learningObjectives?: string[];
    contentVersion?: string;
    passPct?: number;
}
export interface AuthoredCourse {
    id: string;
    title: string;
    summary?: string;
    icon?: string;
    topics: {
        id: string;
        title: string;
        summary?: string;
        items: AuthoredCourseItem[];
    }[];
}
export interface AuthoredCheckpointMetadata {
    id: string;
    courseId: string;
    title: string;
    summary?: string;
    passPct: number;
    contentVersion: string;
}
export interface AuthoredCheckpoint extends AuthoredCheckpointMetadata {
    questions: {
        id: string;
        prompt: string;
        explain?: string;
        choices: {
            label: string;
            correct?: boolean;
        }[];
    }[];
}
export interface CourseChapterNavigation {
    id: string;
    title: string;
    summary: string;
    description: string;
    icon: string;
}
export interface CoursePackNavigation {
    courseId: string;
    title: string;
    summary: string;
    icon: string;
    accent: {
        c1: string;
        c2: string;
    };
    chapters: CourseChapterNavigation[];
}
export interface AuthoredCourseNavigation {
    summary: string;
    accent: CoursePackNavigation['accent'];
    chapters: Readonly<Record<string, Partial<Omit<CourseChapterNavigation, 'id'>>>>;
}
export declare function appendCourseCheckpoint(course: AuthoredCourse, checkpoint: AuthoredCheckpointMetadata, learningObjectives: string[]): AuthoredCourse;
export declare function buildCoursePackNavigation(course: AuthoredCourse, authored: AuthoredCourseNavigation): CoursePackNavigation;
export declare function buildCurriculumNavigation(course: {
    id: string;
    title: string;
    summary?: string;
    topics: readonly {
        id: string;
        title: string;
        summary?: string;
        lessons?: readonly {
            id: string;
        }[];
    }[];
}, authored: AuthoredCourseNavigation, icon?: string): CoursePackNavigation;
export declare function buildAuthoredCourseCurriculum({ packId, version, course, lessons, checkpoint, notebooks, }: {
    packId: string;
    version: string;
    course: AuthoredCourse;
    lessons: readonly AuthoredLesson[];
    checkpoint: AuthoredCheckpoint;
    notebooks: Readonly<Record<string, {
        comic?: unknown;
        [section: string]: unknown;
    }>>;
}): {
    packId: string;
    version: string;
    courses: {
        id: string;
        title: string;
        summary: string;
        topics: {
            id: string;
            title: string;
            summary: string;
            lessons: {
                prereqs: string[];
                skillIds: string[];
                learningObjectives: string[];
                contentVersion: string;
                notebookComic?: {} | undefined;
                book: PackLessonBook;
                notebookContent: {
                    [section: string]: unknown;
                };
                id: string;
                title: string;
                summary?: string;
                estimatedMinutes?: number;
                tags?: string[];
                blocks: AuthoredLessonBlock[];
            }[];
            problems: never[];
            checkpoints: {
                questions: {
                    choices: {
                        id: string;
                        label: string;
                        correct: boolean;
                    }[];
                    id: string;
                    prompt: string;
                    explain?: string;
                }[];
                prereqs: string[];
                skillIds: string[];
                learningObjectives: string[];
                id: string;
                title: string;
                summary: string;
                estimatedMinutes: number;
                contentVersion: string;
            }[];
        }[];
    }[];
};
export * from './coursePackHelpers.js';

// --- courseLessonDoodles.d.ts ---
import type { DoodleTone, PackLessonBook, PackLessonComicPanel } from './lessonBook.js';
import type { PackLesson } from './packCurriculum.js';
export interface LessonFigure {
    definition?: {
        keyword: string;
        examples: readonly string[];
    };
    anatomy?: {
        caption: string;
        lines: readonly {
            code: string;
            note?: string;
            tone?: DoodleTone;
        }[];
    };
    comic?: {
        panels: readonly PackLessonComicPanel[];
    };
}
export declare function courseLessonDoodles(lesson: PackLesson, figure: LessonFigure | undefined): NonNullable<PackLessonBook['doodles']>;

// --- coursePackHelpers.d.ts ---
import type { AuthoredCourse, AuthoredCourseItem, AuthoredLesson } from './courseAuthoring.js';
import type { PackCurriculum } from './packCurriculum.js';
export interface AuthoredChapterCheckpoint {
    readonly topicId: string;
    readonly id: string;
    readonly title: string;
    readonly summary?: string;
    readonly estimatedMinutes?: number;
    readonly contentVersion: string;
    readonly learningObjectives: readonly string[];
    readonly questions: readonly {
        readonly id: string;
        readonly prompt: string;
        readonly explain?: string;
        readonly choices: readonly {
            readonly label: string;
            readonly correct?: boolean;
        }[];
    }[];
}
export interface ChapterCheckpointOptions {
    readonly defaultEstimatedMinutes?: number;
    readonly language?: string;
    readonly useQuestionCountAsMinutes?: boolean;
}
/** Appends each chapter checkpoint to its topic after that chapter's last lesson. */
export declare function withChapterCheckpoints(curriculum: PackCurriculum, checkpoints: readonly AuthoredChapterCheckpoint[], options?: ChapterCheckpointOptions): PackCurriculum;
export interface CourseItemOverrides {
    readonly lessonContentVersions?: Readonly<Record<string, string>>;
    readonly formatReadingObjective?: (item: AuthoredCourseItem, lessonTitle: string) => string;
    readonly checkpointEstimatedMinutes?: Readonly<Record<string, number>>;
}
/** Applies per-lesson content versions, custom reading objective leads, and checkpoint durations. */
export declare function applyCourseItemOverrides(course: AuthoredCourse, lessons: readonly AuthoredLesson[], overrides: CourseItemOverrides): AuthoredCourse;

// --- coursePracticeReplay.d.ts ---
import type { ProblemPlugin } from '@linearbits/runtime/core/types';
import type { CoursePractice, PracticeExample, PracticeFrame } from './course-practice.js';
export declare function coursePracticeReplay(exercise: CoursePractice): ProblemPlugin<PracticeExample, PracticeFrame>;

// --- courseToolkit.d.ts ---
export interface CourseDecisionOption {
    readonly label: string;
    readonly nextId?: string;
    readonly result?: {
        readonly title: string;
        readonly recommendation: string;
        readonly complexity?: string;
        readonly snippet?: string;
        readonly itemIds?: readonly string[];
    };
}
export interface CourseDecisionNode {
    readonly prompt: string;
    readonly context?: string;
    readonly options: readonly CourseDecisionOption[];
}
export interface CourseDecisionTree {
    readonly id: string;
    readonly title: string;
    readonly summary: string;
    readonly rootId: string;
    readonly nodes: Readonly<Record<string, CourseDecisionNode>>;
}
export type CourseCalculatorPreset = 'complexity-budget' | 'ds-operations' | 'system-capacity' | 'sla-availability' | 'go-slice-growth' | 'java-memory-layout' | 'math-calculus-plotter' | 'python-container-cost';
export interface CourseCalculatorInput {
    readonly id: string;
    readonly label: string;
    readonly kind: 'range' | 'number' | 'select';
    readonly min?: number;
    readonly max?: number;
    readonly step?: number;
    readonly defaultValue: number | string;
    readonly unit?: string;
    readonly options?: readonly {
        readonly value: string;
        readonly label: string;
    }[];
}
export interface CourseCalculatorSpec {
    readonly id: string;
    readonly title: string;
    readonly summary: string;
    readonly preset: CourseCalculatorPreset;
    readonly inputs: readonly CourseCalculatorInput[];
    readonly notes?: readonly string[];
}
export interface CourseComparisonRow {
    readonly name: string;
    readonly category: string;
    readonly badges?: readonly string[];
    readonly values: readonly string[];
    readonly takeaway: string;
    readonly itemId?: string;
}
export interface CourseComparisonMatrix {
    readonly id: string;
    readonly title: string;
    readonly summary: string;
    readonly columns: readonly string[];
    readonly rows: readonly CourseComparisonRow[];
}
export interface CourseIdiomPair {
    readonly id: string;
    readonly title: string;
    readonly category: string;
    readonly beforeCode: string;
    readonly afterCode: string;
    readonly whyItMatters: string;
    readonly metric?: string;
    readonly itemId?: string;
}
export interface CourseIdiomTranslator {
    readonly id: string;
    readonly title: string;
    readonly summary: string;
    readonly beforeLabel: string;
    readonly afterLabel: string;
    readonly pairs: readonly CourseIdiomPair[];
}
export interface CourseMemoryStep {
    readonly label: string;
    readonly explanation: string;
    readonly stack: readonly {
        readonly name: string;
        readonly value: string;
        readonly targetId?: string;
    }[];
    readonly heap: readonly {
        readonly id: string;
        readonly kind: string;
        readonly header?: string;
        readonly fields: readonly {
            readonly label: string;
            readonly value: string;
            readonly highlight?: boolean;
        }[];
    }[];
    readonly output?: string;
}
export interface CourseMemoryScenario {
    readonly id: string;
    readonly title: string;
    readonly code: string;
    readonly steps: readonly CourseMemoryStep[];
}
export interface CourseMemoryInspector {
    readonly id: string;
    readonly title: string;
    readonly summary: string;
    readonly scenarios: readonly CourseMemoryScenario[];
}
export interface CourseRefactorDrill {
    readonly id: string;
    readonly title: string;
    readonly category: string;
    readonly buggyCode: string;
    readonly symptom: string;
    readonly prompt: string;
    readonly choices: readonly {
        readonly label: string;
        readonly correct?: boolean;
        readonly fixedCode?: string;
        readonly feedback: string;
    }[];
}
export interface CourseRefactorClinic {
    readonly id: string;
    readonly title: string;
    readonly summary: string;
    readonly drills: readonly CourseRefactorDrill[];
}
export interface CourseReferenceCard {
    readonly id: string;
    readonly category: string;
    readonly title: string;
    readonly signature?: string;
    readonly complexity?: string;
    readonly snippet?: string;
    readonly rules: readonly string[];
    readonly gotcha?: string;
    readonly itemId?: string;
}
export interface CourseReferenceDeck {
    readonly id: string;
    readonly title: string;
    readonly summary: string;
    readonly cards: readonly CourseReferenceCard[];
}
export interface CourseRealWorldScenario {
    readonly id: string;
    readonly title: string;
    readonly system: string;
    readonly domain: string;
    readonly problem: string;
    readonly courseConcept: string;
    readonly architectureMove: string;
    readonly metrics: readonly string[];
    readonly itemIds?: readonly string[];
}
export interface CourseToolkit {
    readonly schema: 1;
    readonly courseId: string;
    readonly title: string;
    readonly subtitle: string;
    readonly decisionTree: CourseDecisionTree;
    readonly calculators: readonly CourseCalculatorSpec[];
    readonly comparisonMatrices: readonly CourseComparisonMatrix[];
    readonly idiomTranslators: readonly CourseIdiomTranslator[];
    readonly memoryInspectors: readonly CourseMemoryInspector[];
    readonly refactorClinics: readonly CourseRefactorClinic[];
    readonly referenceDecks: readonly CourseReferenceDeck[];
    readonly realWorldScenarios: readonly CourseRealWorldScenario[];
}
export declare function defineCourseToolkit(toolkit: CourseToolkit): CourseToolkit;
export declare function validateCourseToolkit(toolkit: CourseToolkit): {
    ok: boolean;
    errors: string[];
};

// --- host.d.ts ---
import { type ReactNode } from 'react';
import type { ExtensionHost } from './types.js';
/** Rendered by Linear Pad around every extension component. Extensions do not render it. */
export declare function ExtensionHostProvider({ host, children, }: {
    host: ExtensionHost;
    children?: ReactNode;
}): import("react").FunctionComponentElement<import("react").ProviderProps<ExtensionHost | null>>;
/** The host API for the extension that owns the calling component. */
export declare function useExtensionHost(): ExtensionHost;

// --- index.d.ts ---
import type { AdminModuleExtensionSpec, ExtensionHookSpec, ExtensionPageSpec, FeatureFlagExtensionSpec, LanguageAdapterSpec, LinearPadPluginPack, PanelExtensionSpec, ProblemAnimationExtensionSpec, ProblemVariantSpec, SettingsTabExtensionSpec } from './types.js';
export type * from './types.js';
export type { PackCurriculum } from './packCurriculum.js';
export type { PackLesson, PackLessonBlock } from './packCurriculum.js';
export type { PackProblem } from './packCurriculum.js';
export type { PackCourseMigration } from './packCurriculum.js';
export * from './courseAuthoring.js';
export * from './courseToolkit.js';
export * from './microCodingAuthoring.js';
export type * from './lessonBook.js';
export * from './validators.js';
export * from './registry.js';
export * from './contract.js';
export * from './host.js';
export * from './context.js';
export * from './contributions.js';
export declare function defineExtensionPage(spec: ExtensionPageSpec): ExtensionPageSpec;
export declare function defineExtensionHook(spec: ExtensionHookSpec): ExtensionHookSpec;
export declare function defineProblemAnimation(spec: ProblemAnimationExtensionSpec): ProblemAnimationExtensionSpec;
export declare function defineProblemVariant(spec: ProblemVariantSpec): ProblemVariantSpec;
export declare function definePanelExtension(spec: PanelExtensionSpec): PanelExtensionSpec;
export declare function defineFeatureFlag(spec: FeatureFlagExtensionSpec): FeatureFlagExtensionSpec;
export declare function defineSettingsTab(spec: SettingsTabExtensionSpec): SettingsTabExtensionSpec;
export declare function defineAdminModule(spec: AdminModuleExtensionSpec): AdminModuleExtensionSpec;
export declare function defineLanguageAdapter(spec: LanguageAdapterSpec): LanguageAdapterSpec;
export declare function definePluginPack(pack: LinearPadPluginPack): LinearPadPluginPack;

// --- lessonBook.d.ts ---
/**
 * The lesson book: what turns a course lesson into the same two-page notebook
 * book a Linear Pad problem opens in. The left page is the lesson's text, the
 * right page its code; the masthead carries the study row a problem has
 * (Animate, Memory Room, Games, Similar, Doodles, Quiz), each shown only when
 * the lesson supplies it.
 *
 * Doodle types mirror Linear Pad's doodle explainer engine. Linear Pad checks
 * at build time that they stay identical, so a scene that type-checks here
 * renders there. Caption text (`DoodleRichText`) supports `[[tone|words]]`
 * highlights and `**words**` emphasis, nothing else.
 */
export type DoodleTone = 'pink' | 'blue' | 'orange' | 'green' | 'purple' | 'teal' | 'yellow' | 'red';
export type DoodleInk = DoodleTone | 'ink' | 'faint';
export type DoodleRichText = string;
/** A box value: a number or a very short string (≤ 4 characters). */
export type DoodleCell = number | string;
export type DoodleIcon = 'person' | 'robot' | 'house' | 'building' | 'door' | 'key' | 'lock' | 'coin' | 'gem' | 'gift' | 'box' | 'backpack' | 'book' | 'clock' | 'flag' | 'map' | 'tree' | 'mountain' | 'island' | 'water' | 'rocket' | 'car' | 'stairs' | 'chart' | 'magnifier' | 'bulb' | 'ticket' | 'puzzle' | 'letters' | 'bomb' | 'crown' | 'bottle' | 'cards' | 'shelf' | 'phone' | 'trophy' | 'calendar' | 'dice' | 'server' | 'folder' | 'camera' | 'roller' | 'chain' | 'scroll' | 'plates' | 'scale' | 'envelope' | 'tictactoe';
/** A short boxed fact under the drawing: label ≤ 12, value ≤ 20. */
export interface DoodleBoardChip {
    label: string;
    value: string;
    tone?: DoodleTone;
}
/** Queue / stack / list under the drawing: label ≤ 8, ≤ 8 items of ≤ 4 chars. */
export interface DoodleStrip {
    label: string;
    items: string[];
}
/** One handwritten line at the bottom of the drawing (≤ 64). */
export interface DoodleSay {
    text: string;
    tone?: DoodleInk;
}
export interface DoodleStoryScene {
    kind: 'story';
    headline?: string;
    props: {
        icon: DoodleIcon;
        label: string;
        sub?: string;
        tone: DoodleTone;
        badge?: string;
    }[];
    arrows?: {
        from: number;
        to: number;
        label?: string;
        tone?: DoodleInk;
        dashed?: boolean;
    }[];
    footer?: string;
}
export interface DoodleCardsScene {
    kind: 'cards';
    headline?: string;
    cards: {
        title: string;
        lines: string[];
        value?: string;
        tone: DoodleTone;
        icon?: DoodleIcon;
        wins?: boolean;
    }[];
    footer?: string;
}
export interface DoodleGrowthScene {
    kind: 'growth';
    headline?: string;
    rows: {
        left: string;
        right: string;
    }[];
    icon?: DoodleIcon;
    mood?: 'happy' | 'worried' | 'dizzy';
    footer?: string;
}
export interface DoodleArrayFrame {
    hint: string;
    values?: DoodleCell[][];
    fresh?: boolean;
    pointers?: {
        row?: number;
        at: number;
        label: string;
        tone: DoodleTone;
    }[];
    marks?: {
        row?: number;
        from: number;
        to?: number;
        tone: DoodleInk;
        style?: 'fill' | 'ring' | 'cross' | 'bracket' | 'done' | 'water';
        level?: number;
    }[];
    hops?: {
        row?: number;
        from: number;
        to: number;
        tone: DoodleTone;
        label?: string;
        both?: boolean;
    }[];
    links?: {
        from: [number, number];
        to: [number, number];
        tone: DoodleTone;
        label?: string;
    }[];
    strip?: DoodleStrip;
    board?: DoodleBoardChip[];
    say?: DoodleSay;
}
export interface DoodleArrayScene {
    kind: 'array';
    headline?: string;
    display?: 'cells' | 'bars';
    rows: {
        label?: string;
        values: DoodleCell[];
        showIndex?: boolean;
    }[];
    showIndex?: boolean;
    frames: DoodleArrayFrame[];
}
export interface DoodleGridFrame {
    hint: string;
    values?: DoodleCell[][];
    fresh?: boolean;
    marks?: {
        r: number;
        c: number;
        r2?: number;
        c2?: number;
        tone: DoodleInk;
        style?: 'fill' | 'ring' | 'cross' | 'done';
    }[];
    arrows?: {
        from: [number, number];
        to: [number, number];
        tone: DoodleTone;
        label?: string;
    }[];
    path?: {
        cells: [number, number][];
        tone: DoodleTone;
    };
    strip?: DoodleStrip;
    board?: DoodleBoardChip[];
    say?: DoodleSay;
}
export interface DoodleGridScene {
    kind: 'grid';
    headline?: string;
    rowLabels?: string[];
    colLabels?: string[];
    cells: DoodleCell[][];
    gaps?: {
        cols?: number[];
        rows?: number[];
    };
    frames: DoodleGridFrame[];
}
export interface DoodleGraphFrame {
    hint: string;
    nodes?: Record<string, 'current' | 'visited' | 'frontier' | 'done' | 'dim'>;
    tones?: Record<string, DoodleTone>;
    tags?: Record<string, string>;
    labels?: Record<string, string>;
    halos?: Record<string, number>;
    hide?: string[];
    edges?: {
        from: string;
        to: string;
        tone: DoodleInk;
        style?: 'bold' | 'dashed' | 'cross';
    }[];
    strip?: DoodleStrip;
    board?: DoodleBoardChip[];
    say?: DoodleSay;
}
export interface DoodleGraphScene {
    kind: 'graph';
    headline?: string;
    directed?: boolean;
    nodes: {
        id: string;
        x: number;
        y: number;
    }[];
    edges: {
        from: string;
        to: string;
        weight?: number | string;
        hidden?: boolean;
        directed?: boolean;
    }[];
    frames: DoodleGraphFrame[];
}
/** One curve of a plot, already sampled: 2–240 [x, y] points in drawing order. */
export interface DoodlePlotCurve {
    points: [number, number][];
    tone: DoodleTone;
    /** ≤ 14, written beside the curve's last point. */
    label?: string;
    dashed?: boolean;
}
/**
 * One frame of a plot. Like every doodle frame it describes its overlays from
 * scratch; the curves stay put.
 */
export interface DoodlePlotFrame {
    hint: string;
    /** Curves (by index) drawn in this frame. Default: all of them. */
    show?: number[];
    /** Dots; `open` draws a hollow dot (a hole in the graph). label ≤ 12 */
    points?: {
        x: number;
        y: number;
        tone: DoodleTone;
        label?: string;
        open?: boolean;
    }[];
    /** Straight lines: a secant, a tangent, a guide down to an axis. label ≤ 12 */
    segments?: {
        from: [number, number];
        to: [number, number];
        tone: DoodleInk;
        label?: string;
        dashed?: boolean;
    }[];
    /** Upright boxes standing on y = 0 (Riemann rectangles); ≤ 48. */
    bars?: {
        x: number;
        width: number;
        height: number;
        tone: DoodleTone;
    }[];
    /** Shades the area between a curve and y = 0 from x = from to x = to. */
    shade?: {
        curve: number;
        from: number;
        to: number;
        tone: DoodleTone;
    };
    board?: DoodleBoardChip[];
    say?: DoodleSay;
}
/** A function graph on labelled axes: limits, slopes, areas, extrema. */
export interface DoodlePlotScene {
    kind: 'plot';
    headline?: string;
    /** Axis ranges in plot units; labels ≤ 6. */
    x: {
        min: number;
        max: number;
        label?: string;
    };
    y: {
        min: number;
        max: number;
        label?: string;
    };
    curves: DoodlePlotCurve[];
    frames: DoodlePlotFrame[];
}
export type DoodleCodeRole = 'setup' | 'guard' | 'loop' | 'branch' | 'lookup' | 'store' | 'update' | 'move' | 'compare' | 'sort' | 'recurse' | 'push' | 'pop' | 'result';
export interface DoodleCodeScene {
    kind: 'code';
    /** One of the lesson's `code` blocks, verbatim. */
    code: string;
    notes: {
        match: string;
        note: string;
        tone: DoodleTone;
        role?: DoodleCodeRole;
        why?: DoodleRichText;
    }[];
    cost: {
        time: string;
        space: string;
    };
}
export type DoodleScene = DoodleStoryScene | DoodleCardsScene | DoodleGrowthScene | DoodleArrayScene | DoodleGridScene | DoodleGraphScene | DoodlePlotScene | DoodleCodeScene;
/** Scenes that play frame by frame; an animation uses one of these. */
export type DoodleFramedScene = DoodleArrayScene | DoodleGridScene | DoodleGraphScene | DoodlePlotScene;
export interface DoodleStep {
    /** kebab-case, unique in its explainer. */
    id: string;
    /** Trail name, ≤ 22. */
    label: string;
    /** ≤ 42. */
    title: string;
    tone: DoodleTone;
    /** 1–3 paragraphs, each ≤ 280 characters. */
    body: DoodleRichText[];
    /** Sticky note, ≤ 160. */
    note?: DoodleRichText;
    scene: DoodleScene;
}
/** A two-character comic: the first panel is speaker `a`, the second `b`. */
export interface PackLessonComicPanel {
    speaker: 'a' | 'b';
    mood: 'happy' | 'smug' | 'worried';
    code: string;
    output: string;
    bubble: string;
}
export interface PackLessonQuizQuestion {
    prompt: string;
    /** 2–4 choices. */
    choices: readonly string[];
    answerIndex: number;
    explanation: string;
}
export type PackLessonNotebookTone = 'pink' | 'blue' | 'orange' | 'green' | 'purple';
export interface PackLessonAnatomyLine {
    code: string;
    note?: string;
    tone?: PackLessonNotebookTone;
}
export interface PackLessonAnatomy {
    title: string;
    lines: readonly PackLessonAnatomyLine[];
    caption: string;
}
export interface PackLessonNestedCircles {
    title: string;
    outer: string;
    chain: readonly string[];
    aside: string;
    caption: string;
}
export interface PackLessonVerbFlowEntry {
    verb: string;
    value: string;
    render: string;
    tone: PackLessonNotebookTone;
}
export interface PackLessonVerbFlow {
    title: string;
    format: string;
    verbs: readonly PackLessonVerbFlowEntry[];
    output: string;
    caption: string;
}
/**
 * Optional study material a lesson brings to its book. Text and code stay in
 * `blocks`; everything here is extra and appears only when supplied.
 */
export interface PackLessonBook {
    /** Definition box around the lesson's first paragraph: the bold keyword and 1–4 short examples (≤ 32 chars). */
    definition?: {
        keyword: string;
        examples: readonly string[];
    };
    /** Annotated code anatomy diagram rendered above the lesson's syntax cheat-sheet table. */
    anatomy?: PackLessonAnatomy;
    /** Nested-circles call/evaluation chain diagram rendered beside the anatomy figure. */
    nestedCircles?: PackLessonNestedCircles;
    /** Format-verb flow diagram rendered beneath the lesson's primary runnable code block. */
    verbFlow?: PackLessonVerbFlow;
    /** Two-panel comic drawn over the lesson's first `warn` callout. */
    comic?: {
        title: string;
        panels: readonly [PackLessonComicPanel, PackLessonComicPanel];
    };
    /** "Check your knowledge" quiz on the masthead: 3–6 questions. */
    quiz?: readonly PackLessonQuizQuestion[];
    /** Animate: one framed doodle scene (2–16 frames) the learner plays like a problem's animation. */
    animation?: DoodleStep;
    /** Doodles: a 5–12 step doodle explainer ending on one of the lesson's code blocks. */
    doodles?: {
        title: string;
        kicker: string;
        steps: readonly DoodleStep[];
    };
    /** Games: a Linear Pad Dojo game id that drills the lesson's idea. */
    game?: string;
    /** Similar: 1–6 item ids, in this pack or Linear Pad's catalog, that teach a related idea. */
    similar?: readonly string[];
}

// --- microCodingAuthoring.d.ts ---
import type { AuthoredCourse as CourseDef, AuthoredLesson as LessonDef } from './courseAuthoring.js';
export type MicroCodingConceptSources = Readonly<Record<string, Partial<Record<MicroCodingLanguage, string[]>>>>;
export type MicroCodingLanguage = 'java' | 'python';
type MicroCodingFacet = 'backtracking' | 'bfs' | 'binary-search' | 'bits' | 'dp' | 'grid' | 'heap' | 'linked-list' | 'maps' | 'monotonic' | 'prefix' | 'queue' | 'recursion' | 'sorting' | 'tree' | 'trie' | 'two-pointers' | 'union-find';
export interface MicroCodingTopicSpec {
    id: string;
    title: string;
    summary: string;
}
export interface MicroCodingLessonSpec {
    id: string;
    topicId: string;
    title: string;
    summary: string;
    estimatedMinutes: number;
    tags?: string[];
    facet?: MicroCodingFacet;
    intro: string;
    syntax: Array<[string, string]>;
    code: string;
    expectedStdout: string;
    challenge: string;
    seenIn: string;
    variations: string[];
    warning?: string;
    keyPoints: string[];
}
export interface MicroCodingConceptCoverage {
    conceptKey: string;
    facet: MicroCodingFacet;
    sourceProblemIds: string[];
}
export declare function microCodingConceptCoverage(language: MicroCodingLanguage, sources: MicroCodingConceptSources): MicroCodingConceptCoverage[];
export declare function buildMicroCodingLessons(language: MicroCodingLanguage, displayLanguage: string, specs: readonly MicroCodingLessonSpec[], sources: MicroCodingConceptSources): LessonDef[];
export declare function buildMicroCodingTopics(topicSpecs: readonly MicroCodingTopicSpec[], lessonSpecs: readonly MicroCodingLessonSpec[]): Array<MicroCodingTopicSpec & {
    lessonIds: string[];
}>;
export declare function buildMicroCodingCourse({ id, title, summary, icon, language, contentVersion, topics, lessons, }: {
    id: string;
    title: string;
    summary: string;
    icon: string;
    language: MicroCodingLanguage;
    contentVersion: string;
    topics: ReadonlyArray<MicroCodingTopicSpec & {
        lessonIds: string[];
    }>;
    lessons: readonly LessonDef[];
}): CourseDef;
export {};

// --- packCurriculum.d.ts ---
import type { PackLessonBook } from './lessonBook.js';
/** Inline text supports **bold**, _em_, `code`, ==highlight==, and [label](https://…). */
export type PackLessonBlock = {
    kind: 'heading';
    level: 2 | 3;
    text: string;
} | {
    kind: 'prose';
    text: string;
} | {
    kind: 'callout';
    tone: 'note' | 'remember' | 'warn';
    title?: string;
    text: string;
} | {
    kind: 'code';
    id?: string;
    lang: string;
    code: string;
    caption?: string;
    run?: {
        stdin?: string;
        expectedStdout?: string;
        challenge?: string;
    };
} | {
    kind: 'list';
    ordered?: boolean;
    items: readonly string[];
} | {
    kind: 'steps';
    steps: readonly {
        title?: string;
        caption: string;
    }[];
} | {
    kind: 'keyPoints';
    points: readonly string[];
} | {
    kind: 'divider';
} | {
    kind: 'image';
    src: string;
    alt?: string;
    caption?: string;
    width?: number;
    height?: number;
} | {
    kind: 'table';
    withHeadings?: boolean;
    rows: readonly (readonly string[])[];
};
export interface PackLesson {
    id: string;
    title: string;
    summary?: string;
    estimatedMinutes?: number;
    contentVersion: string;
    learningObjectives?: readonly string[];
    /** IDs of items in this pack a learner finishes first. */
    prereqs?: readonly string[];
    blocks: readonly PackLessonBlock[];
    /**
     * Study extras for the lesson's two-page book. Every lesson needs a `prose`
     * block (the text page) and a `code` block (the code page); the book adds
     * the problem-style study row on top.
     */
    book?: PackLessonBook;
}
export interface PackCurriculum {
    packId: string;
    version: string;
    migrations?: readonly PackCourseMigration[];
    courses: readonly {
        id: string;
        title: string;
        summary?: string;
        topics: readonly {
            id: string;
            title: string;
            summary?: string;
            /** Readings shown before the topic's problems and checkpoints, in this order. */
            lessons?: readonly PackLesson[];
            problems: readonly {
                id: string;
                narrative?: string;
                prereqs?: readonly string[];
                solutions?: readonly {
                    language: 'go' | 'java' | 'python';
                    file: string;
                    code: string;
                }[];
                requiredForCompletion?: boolean;
                /** A reference explainer served under the same access rules as its solution. */
                doodles?: NonNullable<PackLessonBook['doodles']> & {
                    itemId: string;
                };
            }[];
            checkpoints?: readonly {
                id: string;
                title: string;
                contentVersion: string;
                prereqs?: readonly string[];
                questions: readonly {
                    id: string;
                    prompt: string;
                    explain?: string;
                    choices: readonly {
                        id: string;
                        label: string;
                        correct: boolean;
                    }[];
                }[];
            }[];
        }[];
    }[];
}
export type PackProblem = PackCurriculum['courses'][number]['topics'][number]['problems'][number];
export type PackCourseMigration = {
    id: string;
    kind: 'adopt-course';
    courseId: string;
} | {
    id: string;
    kind: 'move-course-progress';
    sourceCourseId: string;
    courseId: string;
    items: readonly {
        from: string;
        to: string;
    }[];
    topics?: readonly {
        from: string;
        to: string;
    }[];
    drafts?: readonly {
        from: string;
        to: string;
    }[];
};

// --- registry.d.ts ---
import type { LanguageAdapterSpec, LinearPadPluginPack } from './types.js';
export interface PluginPackEntry {
    source: string;
    pack: LinearPadPluginPack;
}
/**
 * A module built into the host app, such as Linear Pad's `jobs` or `billing`.
 * Packs may name it in `requires`, no pack may take its ID, and it is active
 * while its host `flag` is on.
 */
export interface HostModuleSpec {
    id: string;
    /** Host flag key that switches the module, read with `isFlagEnabled`. */
    flag: string;
}
export interface ModuleRegistryOptions {
    /** Language IDs the host editor already owns. */
    reservedLanguages?: readonly string[];
    /** Host modules packs may require; `isPackActive` also answers for them. */
    hostModules?: readonly HostModuleSpec[];
}
export declare function buildPluginRegistry(entries: readonly PluginPackEntry[], reservedLanguages?: readonly string[]): {
    /** Every pack, each listed after the packs it `requires`. */
    packs: readonly LinearPadPluginPack[];
    languages: readonly LanguageAdapterSpec[];
    getLanguageAdapter(id: string): LanguageAdapterSpec | undefined;
    /**
     * True when the pack is installed, its module `flag` (if any) is on, and
     * every pack it requires is active. Contribution-level flags are separate.
     */
    isPackActive(id: string, isFlagEnabled: (key: string) => boolean): boolean;
};
/**
 * `buildPluginRegistry` for a host with built-in modules: packs may name a host
 * module in `requires`, and `isPackActive(id)` reports a host module as active
 * while its flag is on.
 */
export declare function buildModuleRegistry(entries: readonly PluginPackEntry[], { reservedLanguages, hostModules }?: ModuleRegistryOptions): {
    /** Every pack, each listed after the packs it `requires`. */
    packs: readonly LinearPadPluginPack[];
    languages: readonly LanguageAdapterSpec[];
    getLanguageAdapter(id: string): LanguageAdapterSpec | undefined;
    /**
     * True when the pack is installed, its module `flag` (if any) is on, and
     * every pack it requires is active. Contribution-level flags are separate.
     */
    isPackActive(id: string, isFlagEnabled: (key: string) => boolean): boolean;
};

// --- testing.d.ts ---
import { type ComponentType, type ReactNode } from 'react';
import type { ExtensionEventMap, ExtensionEventType, ExtensionHost, ExtensionNoticeTone, ExtensionViewer, ExtensionWorkspaceContext, LinearPadPluginPack } from './types.js';
export interface RecordedExtensionNotice {
    readonly message: string;
    readonly tone: ExtensionNoticeTone;
}
export interface RecordedExtensionFetch {
    readonly path: string;
    readonly init?: RequestInit;
}
export interface TestExtensionHostOptions {
    extensionId?: string;
    viewer?: Partial<ExtensionViewer>;
    context?: Partial<ExtensionWorkspaceContext>;
    flags?: Readonly<Record<string, boolean>>;
    /** Module IDs `host.isModuleActive` reports; any other ID reads as off. */
    activeModules?: Readonly<Record<string, boolean>>;
    initialStorage?: Readonly<Record<string, unknown>>;
    initialAccountStorage?: Readonly<Record<string, unknown>>;
    fetchHandler?: (path: string, init?: RequestInit) => Response | Promise<Response>;
}
export interface TestExtensionHostController {
    readonly host: ExtensionHost;
    readonly navigations: string[];
    readonly notices: RecordedExtensionNotice[];
    readonly fetches: RecordedExtensionFetch[];
    emit<K extends ExtensionEventType>(type: K, payload: ExtensionEventMap[K]): Promise<void>;
    setContext(patch: Partial<ExtensionWorkspaceContext>): ExtensionWorkspaceContext;
    setFlag(key: string, enabled: boolean): void;
    setModuleActive(id: string, active: boolean): void;
}
/**
 * Creates a self-contained in-memory `ExtensionHost` controller so contributors
 * can unit-test pages, panels, hooks, commands, and studio actions without
 * booting the full Linear Pad shell.
 */
export declare function createTestExtensionHost(options?: TestExtensionHostOptions): TestExtensionHostController;
/**
 * Builds a React `wrapper` component for `@testing-library/react`'s `render(ui, { wrapper })`.
 */
export declare function createExtensionTestWrapper(controllerOrOptions?: TestExtensionHostController | TestExtensionHostOptions): ComponentType<{
    children?: ReactNode;
}>;
/**
 * Runs every structural, namespace, and registry-collision check on a `LinearPadPluginPack`,
 * throwing a detailed error if anything violates the Linear Pad extension contract.
 */
export declare function assertValidPluginPack(pack: LinearPadPluginPack, options?: {
    reservedLanguages?: readonly string[];
}): LinearPadPluginPack;

// --- types.d.ts ---
import type { CanvasMode, ProblemPlugin } from '@linearbits/runtime/core/types';
import type { ComponentType } from 'react';
import type { LucideIcon } from 'lucide-react';
export type PluginDifficulty = 'Easy' | 'Medium' | 'Hard';
export interface ProblemVariantSpec {
    problemId: string;
    animations: readonly string[];
    default?: string;
    labels?: Readonly<Record<string, string>>;
}
export interface ProblemAnimationExtensionSpec {
    meta: {
        id: string;
        title: string;
        difficulty: PluginDifficulty;
        tags: readonly string[];
        summary: string;
        timeComplexity?: string;
        spaceComplexity?: string;
    };
    load: () => Promise<ProblemPlugin<any, any>>;
    study?: {
        doodles?: boolean;
        /** Other problem IDs owned by this pack, in teaching order. */
        similar?: readonly string[];
        brief?: {
            statement: string;
            example: {
                stdin: string;
                stdout: string;
            };
        };
    };
}
export type PanelCategory = 'Visualize' | 'Practice' | 'Progress' | 'Reference' | 'Code' | 'Workspace' | 'Problem' | 'Effects' | 'Other';
export type PanelExtensionNodeTier = 'narrow' | 'standard' | 'wide' | 'board';
export interface PanelExtensionChrome {
    hideTargetHandle?: boolean;
    hideSourceHandle?: boolean;
    panelMinClass?: string;
    bodyMinClass?: string;
    codeLike?: boolean;
    bodyFlex?: boolean;
    contentSized?: boolean;
}
export type ExtensionComponentLoader = () => Promise<{
    default: ComponentType;
}>;
export interface PanelExtensionSpec {
    id: string;
    title: string;
    category: PanelCategory;
    modes: readonly CanvasMode[];
    icon: LucideIcon;
    size: {
        w: number;
        estH: number;
        cap?: number;
    };
    tier: PanelExtensionNodeTier;
    accent?: string;
    optional?: boolean;
    builtin?: boolean;
    sidebarOnly?: boolean;
    modeFlags?: Partial<Record<CanvasMode, 'builtin' | 'optional'>>;
    chrome?: PanelExtensionChrome;
    /** Optional extension feature flag key; when set, hides the panel while the flag is off. */
    flag?: string;
    loadBody: ExtensionComponentLoader;
}
export interface FeatureFlagExtensionSpec {
    key: string;
    label: string;
    description: string;
    defaultOn: boolean;
    group?: 'core' | 'learning' | 'interviews' | 'jobs' | 'commerce' | 'platform' | 'labs' | 'external';
    buildAvailability?: 'all' | 'development';
}
export interface SettingsTabExtensionSpec {
    id: string;
    label: string;
    order?: number;
    /** Optional extension feature flag key; when set, hides the tab while the flag is off. */
    flag?: string;
    load: ExtensionComponentLoader;
}
export interface AdminModuleExtensionSpec {
    id: string;
    title: string;
    eyebrow: string;
    description: string;
    capabilities: readonly string[];
    group: 'Content' | 'Operations' | 'Customers' | 'Insights' | 'Settings' | 'Platform';
    path: string;
    icon: LucideIcon;
    accent: string;
    load: ExtensionComponentLoader;
}
export type ExtensionLanguageFamily = 'web' | 'script' | 'systems' | 'jvm' | 'other';
export type ExtensionLanguageTone = 'accent' | 'good' | 'team1' | 'team2';
export interface ExtensionScratchRunRequest {
    readonly code: string;
    readonly stdin?: string;
    readonly timeoutMs?: number;
}
export interface ExtensionScratchRunResult {
    readonly ok: boolean;
    readonly stdout: string;
    readonly stderr: string;
    readonly exitCode: number | null;
    readonly timeMs: number;
    readonly error?: string;
}
export interface LanguageAdapterSpec {
    id: string;
    label: string;
    aliases?: readonly string[];
    fileExtension: string;
    /** Compact 1-4 character monogram shown in language selectors (e.g. `SQL`, `Lua`). */
    short?: string;
    /** One-line runtime or dialect hint shown beneath the language title. */
    subtitle?: string;
    /** Grouping lane in language pickers; defaults to `'other'`. */
    family?: ExtensionLanguageFamily;
    /** Visual accent token for language badges; defaults to `'accent'`. */
    tone?: ExtensionLanguageTone;
    /** Single-line comment prefix (e.g. `'//'`, `'#'`, `'--'`) used by editor & TypeAlong. */
    lineComment?: string;
    /** Default scratch template seeded when opening an empty buffer in this language. */
    starterTemplate?: string;
    /** Lazy CodeMirror 6 `LanguageSupport` or `Extension` loader for syntax highlighting. */
    loadLanguageSupport?: () => Promise<unknown>;
    /**
     * Optional sandboxed local/WASM execution handler for unverified scratch & lesson
     * snippets. Never used for Ed25519-attested server mastery or certification runs.
     */
    executeScratch?: (request: ExtensionScratchRunRequest) => Promise<ExtensionScratchRunResult>;
}
/** Who may open an extension page. Signed-out visitors see the sign-in wall on `signed-in` pages. */
export type ExtensionPageAccess = 'public' | 'signed-in';
/**
 * A full page served at `/ext/<path>`. The first path segment must be the
 * owning pack ID, so two extensions can never claim the same URL and no
 * extension can shadow a core route.
 */
export interface ExtensionPageSpec {
    id: string;
    path: string;
    title: string;
    access?: ExtensionPageAccess;
    /** Extension feature flag key; when set, the page is hidden while the flag is off. */
    flag?: string;
    load: ExtensionComponentLoader;
}
export type ExtensionNavSection = 'tools' | 'practice' | 'knowledge' | 'sidebar';
/**
 * A navigation entry contributed by an extension pack to the Tools menu,
 * Sidebar, or grouped navigation menus. `path` resolves under `/ext/<path>` and
 * must start with the owning pack ID.
 */
export interface ExtensionNavItemSpec {
    id: string;
    label: string;
    description?: string;
    icon: LucideIcon;
    path: string;
    section?: ExtensionNavSection;
    order?: number;
    badge?: string;
    access?: ExtensionPageAccess;
    flag?: string;
}
/**
 * An interactive command contributed to the `⌘K` Command Palette / Global Search.
 * Supply either `path` (in-app navigation under `/ext/<path>`) or `run(host)`.
 */
export interface ExtensionCommandSpec {
    id: string;
    title: string;
    subtitle?: string;
    keywords?: readonly string[];
    icon?: LucideIcon;
    shortcut?: string;
    access?: ExtensionPageAccess;
    flag?: string;
    path?: string;
    run?: (host: ExtensionHost) => void | Promise<void>;
}
export interface ExtensionSearchHit {
    id: string;
    title: string;
    subtitle?: string;
    badge?: string;
    /** Extension-relative path under `/ext/<path>`, starting with the owning pack ID. */
    path: string;
}
/**
 * Dynamic search provider queried by Global Search (`⌘K`). Errors or timeouts are
 * isolated to the owning pack and never block core search results.
 */
export interface ExtensionSearchProviderSpec {
    id: string;
    label: string;
    access?: ExtensionPageAccess;
    flag?: string;
    search: (query: string, host: ExtensionHost) => readonly ExtensionSearchHit[] | Promise<readonly ExtensionSearchHit[]>;
}
export type ExtensionStudioSurface = 'problem' | 'lesson';
/**
 * Contextual action chip rendered on the Problem or Lesson Book masthead.
 * Clicking opens the lazy component inside an error-isolated studio drawer
 * scoped with live `useExtensionContext()`.
 */
export interface ExtensionStudioActionSpec {
    id: string;
    label: string;
    title?: string;
    icon: LucideIcon;
    surfaces: readonly ExtensionStudioSurface[];
    order?: number;
    access?: ExtensionPageAccess;
    flag?: string;
    load: ExtensionComponentLoader;
}
/**
 * Global keyboard shortcut contributed by an extension pack, surfaced in the
 * Shortcuts Help overlay and ignored while typing inside editable fields.
 */
export interface ExtensionShortcutSpec {
    id: string;
    /** Chord specification such as `'Alt+Shift+J'` or `'Mod+Shift+Y'`. */
    keys: string;
    description: string;
    group?: string;
    access?: ExtensionPageAccess;
    flag?: string;
    path?: string;
    run?: (host: ExtensionHost) => void | Promise<void>;
}
/** Reactive read-only snapshot of the learner's active workspace context. */
export interface ExtensionWorkspaceContext {
    readonly route: string;
    readonly path: string;
    /** Current URL query string (e.g. `"?item=two-sum"`), or `""` when none. */
    readonly search?: string;
    readonly problemId: string | null;
    readonly lessonId: string | null;
    readonly courseId: string | null;
    readonly language: string;
    readonly theme: 'light' | 'dark';
    readonly canvasMode: CanvasMode | null;
}
/**
 * Events the host publishes to extensions. Payloads are deliberately small and
 * stable: adding a field is a minor change, removing or renaming one is a
 * breaking change that requires a new host API version.
 */
export interface ExtensionEventMap {
    /** The visible app page changed. `route` is the core route key, `path` the app-relative pathname. */
    'route.changed': {
        route: string;
        path: string;
    };
    /** The viewer signed in or out. */
    'viewer.changed': {
        signedIn: boolean;
    };
    /** A problem latched its first verified passing run for this learner. */
    'problem.solved': {
        problemId: string;
    };
    /** A learning event (run, quiz, recall, review) was recorded for a catalog item. */
    'learning.recorded': {
        itemId: string;
        source: string;
        correct: boolean;
        scorePct: number | null;
    };
    /** A problem was opened in the Problem Studio or workspace. */
    'problem.opened': {
        problemId: string;
        courseId: string | null;
    };
    /** A structured lesson was marked complete. */
    'lesson.completed': {
        lessonId: string;
        courseId: string | null;
    };
    /** The active programming language selection changed. */
    'language.changed': {
        language: string;
    };
    /** The active UI color theme changed. */
    'theme.changed': {
        theme: 'light' | 'dark';
    };
    /** A local scratch or hosted code run completed. */
    'run.completed': {
        problemId: string | null;
        language: string;
        ok: boolean;
        verified: boolean;
    };
}
export type ExtensionEventType = keyof ExtensionEventMap;
export type ExtensionEventHandler<K extends ExtensionEventType> = (payload: Readonly<ExtensionEventMap[K]>, host: ExtensionHost) => void | Promise<void>;
/**
 * Background behavior with no UI. Handlers run after the core work that
 * produced the event has finished, are isolated from each other, and can never
 * break or delay the core flow that emitted the event.
 */
export interface ExtensionHookSpec {
    id: string;
    /** Optional extension feature flag key; when set, skips event handlers while the flag is off. */
    flag?: string;
    on: {
        readonly [K in ExtensionEventType]?: ExtensionEventHandler<K>;
    };
}
export interface ExtensionViewer {
    signedIn: boolean;
    displayName: string | null;
    /** True for operators who can open the admin console. */
    staff: boolean;
}
/** JSON values persisted in this browser, namespaced to one extension. */
export interface ExtensionStorage {
    get<T = unknown>(key: string): T | null;
    set(key: string, value: unknown): void;
    remove(key: string): void;
}
/**
 * JSON values saved on the viewer's account, namespaced to one extension, so
 * they follow the member across devices. Requires a signed-in member: while
 * `available` is false every call rejects. Keys are 1-128 characters of
 * `A-Z a-z 0-9 . _ : -`; a value is at most 32 KiB of JSON; an extension keeps
 * at most 100 keys per account. Values are included in the member's data export
 * and removed when the account is erased.
 */
export interface ExtensionAccountStorage {
    readonly available: boolean;
    /** Resolves `null` for a key that was never set. */
    get<T = unknown>(key: string): Promise<T | null>;
    set(key: string, value: unknown): Promise<void>;
    remove(key: string): Promise<void>;
    /** The extension's keys on this account, sorted. */
    keys(): Promise<string[]>;
}
export type ExtensionNoticeTone = 'info' | 'success' | 'error';
/**
 * The stable surface an extension uses to talk to Linear Pad. Extensions
 * should reach the app only through this object (via `useExtensionHost()` in
 * components, or the `host` argument in hooks), never through core imports.
 */
export interface ExtensionHost {
    readonly apiVersion: number;
    /** The owning pack ID. */
    readonly extensionId: string;
    readonly viewer: ExtensionViewer;
    /** Navigate within the app, e.g. `/learn` or `/ext/acme`. Other origins are ignored. */
    navigate(path: string): void;
    notify(message: string, options?: {
        tone?: ExtensionNoticeTone;
    }): void;
    /**
     * Reads an extension feature flag declared by any installed pack, or the
     * switch of a host core module such as `jobs` or `billing`.
     */
    isFlagEnabled(key: string): boolean;
    /**
     * Whether a module is installed and on: an installed pack ID or a host core
     * module ID (`jobs`, `billing`, …). A pack is on when its own switch and
     * every module it requires are on, so use this, not `isFlagEnabled`, for an
     * optional integration with another module. Unknown IDs read as off.
     * Hosts before plugin-sdk 0.12.0 do not provide it.
     */
    isModuleActive(id: string): boolean;
    on<K extends ExtensionEventType>(type: K, handler: (payload: Readonly<ExtensionEventMap[K]>) => void): () => void;
    /**
     * Calls the Pad API with the viewer's session. Only `/api/ext/...` paths
     * are allowed, which is where backend extension modules are mounted.
     */
    fetch(path: string, init?: RequestInit): Promise<Response>;
    readonly storage: ExtensionStorage;
    readonly accountStorage: ExtensionAccountStorage;
    /** Snapshot of the active route, open problem/lesson/course, editor language, and theme. */
    readonly context: ExtensionWorkspaceContext;
}
export interface LinearPadPluginPack {
    id: string;
    apiVersion: 1;
    version: string;
    displayName?: string;
    description?: string;
    /**
     * Sidebar section that lists this pack's course track, such as "Mathematics".
     * A label matching a built-in section joins it; any other label gets its own
     * section. Defaults to "Courses".
     */
    trackSection?: string;
    /**
     * Module group the `/ext` catalog and admin workbench list this pack under,
     * such as "Career" or "Operations". 1-40 characters; defaults to "General".
     */
    category?: string;
    /**
     * Modules this one needs: pack IDs, or IDs of modules built into the host
     * app (Linear Pad's `jobs`, `billing`, `learn`, …). Startup fails when one is
     * neither or the graph has a cycle, packs load after the packs they require,
     * and this module is off whenever a required module is off.
     */
    requires?: readonly string[];
    /**
     * Module switch: one of this pack's own `featureFlags` keys. While it is off,
     * the pages, nav items, commands, search providers, studio actions,
     * shortcuts, hooks, panels, and settings tabs of this pack (and of packs
     * requiring it) are hidden or idle. Admin modules stay reachable.
     */
    flag?: string;
    /**
     * Name of the paired Go module served at `/api/ext/<backendModule>/`, shown
     * in the catalog and admin workbench. Lowercase letters, digits, `-`, `_`.
     */
    backendModule?: string;
    problems?: readonly ProblemAnimationExtensionSpec[];
    variants?: readonly ProblemVariantSpec[];
    languages?: readonly LanguageAdapterSpec[];
    /** @deprecated Prefer `@linearbits/sdk` `defineModule` for platform UI extensions; keep `@linearbits/plugin-sdk` for course packs. */
    panels?: readonly PanelExtensionSpec[];
    /** @deprecated Prefer `@linearbits/sdk` `defineModule` for platform UI extensions. */
    featureFlags?: readonly FeatureFlagExtensionSpec[];
    /** @deprecated Prefer `@linearbits/sdk` `defineModule` for platform UI extensions. */
    settingsTabs?: readonly SettingsTabExtensionSpec[];
    /** @deprecated Prefer `@linearbits/sdk` `defineModule` for platform UI extensions. */
    adminModules?: readonly AdminModuleExtensionSpec[];
    /** @deprecated Prefer `@linearbits/sdk` `defineModule` for platform UI extensions. */
    pages?: readonly ExtensionPageSpec[];
    /** @deprecated Prefer `@linearbits/sdk` `defineModule` for platform UI extensions. */
    hooks?: readonly ExtensionHookSpec[];
    /** @deprecated Prefer `@linearbits/sdk` `defineModule` for platform UI extensions. */
    navItems?: readonly ExtensionNavItemSpec[];
    /** @deprecated Prefer `@linearbits/sdk` `defineModule` for platform UI extensions. */
    commands?: readonly ExtensionCommandSpec[];
    /** @deprecated Prefer `@linearbits/sdk` `defineModule` for platform UI extensions. */
    searchProviders?: readonly ExtensionSearchProviderSpec[];
    /** @deprecated Prefer `@linearbits/sdk` `defineModule` for platform UI extensions. */
    studioActions?: readonly ExtensionStudioActionSpec[];
    /** @deprecated Prefer `@linearbits/sdk` `defineModule` for platform UI extensions. */
    shortcuts?: readonly ExtensionShortcutSpec[];
}
export interface ValidationResult {
    ok: boolean;
    errors: string[];
}

// --- ui.d.ts ---
import { type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react';
import type { LucideIcon } from 'lucide-react';
export type ExtTone = 'neutral' | 'accent' | 'success' | 'warn' | 'danger';
export type ExtButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
export type ExtButtonSize = 'sm' | 'md';
export interface ExtCardProps {
    title?: ReactNode;
    eyebrow?: ReactNode;
    subtitle?: ReactNode;
    actions?: ReactNode;
    children?: ReactNode;
    className?: string;
}
/** Token-bound surface card matching Linear Pad's native panel and book chrome. */
export declare function ExtCard({ title, eyebrow, subtitle, actions, children, className, }: ExtCardProps): import("react").DetailedReactHTMLElement<{
    className: string;
}, HTMLElement>;
export interface ExtButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'prefix'> {
    variant?: ExtButtonVariant;
    size?: ExtButtonSize;
    icon?: LucideIcon;
}
/** Accessible button styled with Linear Pad theme tokens. */
export declare function ExtButton({ variant, size, icon: Icon, className, children, type, ...rest }: ExtButtonProps): import("react").DetailedReactHTMLElement<{
    form?: string | undefined | undefined;
    slot?: string | undefined | undefined;
    style?: import("react").CSSProperties | undefined;
    title?: string | undefined | undefined;
    value?: string | number | readonly string[] | undefined;
    suppressHydrationWarning?: boolean | undefined | undefined;
    color?: string | undefined | undefined;
    id?: string | undefined | undefined;
    lang?: string | undefined | undefined;
    name?: string | undefined | undefined;
    nonce?: string | undefined | undefined;
    part?: string | undefined | undefined;
    role?: import("react").AriaRole | undefined;
    tabIndex?: number | undefined | undefined;
    "aria-activedescendant"?: string | undefined | undefined;
    "aria-atomic"?: (boolean | "false" | "true") | undefined;
    "aria-autocomplete"?: "none" | "inline" | "list" | "both" | undefined | undefined;
    "aria-braillelabel"?: string | undefined | undefined;
    "aria-brailleroledescription"?: string | undefined | undefined;
    "aria-busy"?: (boolean | "false" | "true") | undefined;
    "aria-checked"?: boolean | "false" | "mixed" | "true" | undefined | undefined;
    "aria-colcount"?: number | undefined | undefined;
    "aria-colindex"?: number | undefined | undefined;
    "aria-colindextext"?: string | undefined | undefined;
    "aria-colspan"?: number | undefined | undefined;
    "aria-controls"?: string | undefined | undefined;
    "aria-current"?: boolean | "false" | "true" | "page" | "step" | "location" | "date" | "time" | undefined | undefined;
    "aria-describedby"?: string | undefined | undefined;
    "aria-description"?: string | undefined | undefined;
    "aria-details"?: string | undefined | undefined;
    "aria-disabled"?: (boolean | "false" | "true") | undefined;
    "aria-dropeffect"?: "none" | "copy" | "execute" | "link" | "move" | "popup" | undefined | undefined;
    "aria-errormessage"?: string | undefined | undefined;
    "aria-expanded"?: (boolean | "false" | "true") | undefined;
    "aria-flowto"?: string | undefined | undefined;
    "aria-grabbed"?: (boolean | "false" | "true") | undefined;
    "aria-haspopup"?: boolean | "false" | "true" | "menu" | "listbox" | "tree" | "grid" | "dialog" | undefined | undefined;
    "aria-hidden"?: (boolean | "false" | "true") | undefined;
    "aria-invalid"?: boolean | "false" | "true" | "grammar" | "spelling" | undefined | undefined;
    "aria-keyshortcuts"?: string | undefined | undefined;
    "aria-label"?: string | undefined | undefined;
    "aria-labelledby"?: string | undefined | undefined;
    "aria-level"?: number | undefined | undefined;
    "aria-live"?: "off" | "assertive" | "polite" | undefined | undefined;
    "aria-modal"?: (boolean | "false" | "true") | undefined;
    "aria-multiline"?: (boolean | "false" | "true") | undefined;
    "aria-multiselectable"?: (boolean | "false" | "true") | undefined;
    "aria-orientation"?: "horizontal" | "vertical" | undefined | undefined;
    "aria-owns"?: string | undefined | undefined;
    "aria-placeholder"?: string | undefined | undefined;
    "aria-posinset"?: number | undefined | undefined;
    "aria-pressed"?: boolean | "false" | "mixed" | "true" | undefined | undefined;
    "aria-readonly"?: (boolean | "false" | "true") | undefined;
    "aria-relevant"?: "additions" | "additions removals" | "additions text" | "all" | "removals" | "removals additions" | "removals text" | "text" | "text additions" | "text removals" | undefined | undefined;
    "aria-required"?: (boolean | "false" | "true") | undefined;
    "aria-roledescription"?: string | undefined | undefined;
    "aria-rowcount"?: number | undefined | undefined;
    "aria-rowindex"?: number | undefined | undefined;
    "aria-rowindextext"?: string | undefined | undefined;
    "aria-rowspan"?: number | undefined | undefined;
    "aria-selected"?: (boolean | "false" | "true") | undefined;
    "aria-setsize"?: number | undefined | undefined;
    "aria-sort"?: "none" | "ascending" | "descending" | "other" | undefined | undefined;
    "aria-valuemax"?: number | undefined | undefined;
    "aria-valuemin"?: number | undefined | undefined;
    "aria-valuenow"?: number | undefined | undefined;
    "aria-valuetext"?: string | undefined | undefined;
    dangerouslySetInnerHTML?: {
        __html: string | TrustedHTML;
    } | undefined | undefined;
    onCopy?: import("react").ClipboardEventHandler<HTMLButtonElement> | undefined;
    onCopyCapture?: import("react").ClipboardEventHandler<HTMLButtonElement> | undefined;
    onCut?: import("react").ClipboardEventHandler<HTMLButtonElement> | undefined;
    onCutCapture?: import("react").ClipboardEventHandler<HTMLButtonElement> | undefined;
    onPaste?: import("react").ClipboardEventHandler<HTMLButtonElement> | undefined;
    onPasteCapture?: import("react").ClipboardEventHandler<HTMLButtonElement> | undefined;
    onCompositionEnd?: import("react").CompositionEventHandler<HTMLButtonElement> | undefined;
    onCompositionEndCapture?: import("react").CompositionEventHandler<HTMLButtonElement> | undefined;
    onCompositionStart?: import("react").CompositionEventHandler<HTMLButtonElement> | undefined;
    onCompositionStartCapture?: import("react").CompositionEventHandler<HTMLButtonElement> | undefined;
    onCompositionUpdate?: import("react").CompositionEventHandler<HTMLButtonElement> | undefined;
    onCompositionUpdateCapture?: import("react").CompositionEventHandler<HTMLButtonElement> | undefined;
    onFocus?: import("react").FocusEventHandler<HTMLButtonElement> | undefined;
    onFocusCapture?: import("react").FocusEventHandler<HTMLButtonElement> | undefined;
    onBlur?: import("react").FocusEventHandler<HTMLButtonElement> | undefined;
    onBlurCapture?: import("react").FocusEventHandler<HTMLButtonElement> | undefined;
    onChange?: import("react").ChangeEventHandler<HTMLButtonElement, Element> | undefined;
    onChangeCapture?: import("react").ChangeEventHandler<HTMLButtonElement, Element> | undefined;
    onBeforeInput?: import("react").InputEventHandler<HTMLButtonElement> | undefined;
    onBeforeInputCapture?: import("react").InputEventHandler<HTMLButtonElement> | undefined;
    onInput?: import("react").InputEventHandler<HTMLButtonElement> | undefined;
    onInputCapture?: import("react").InputEventHandler<HTMLButtonElement> | undefined;
    onReset?: import("react").ReactEventHandler<HTMLButtonElement> | undefined;
    onResetCapture?: import("react").ReactEventHandler<HTMLButtonElement> | undefined;
    onSubmit?: import("react").SubmitEventHandler<HTMLButtonElement> | undefined;
    onSubmitCapture?: import("react").SubmitEventHandler<HTMLButtonElement> | undefined;
    onInvalid?: import("react").ReactEventHandler<HTMLButtonElement> | undefined;
    onInvalidCapture?: import("react").ReactEventHandler<HTMLButtonElement> | undefined;
    onLoad?: import("react").ReactEventHandler<HTMLButtonElement> | undefined;
    onLoadCapture?: import("react").ReactEventHandler<HTMLButtonElement> | undefined;
    onError?: import("react").ReactEventHandler<HTMLButtonElement> | undefined;
    onErrorCapture?: import("react").ReactEventHandler<HTMLButtonElement> | undefined;
    onKeyDown?: import("react").KeyboardEventHandler<HTMLButtonElement> | undefined;
    onKeyDownCapture?: import("react").KeyboardEventHandler<HTMLButtonElement> | undefined;
    onKeyPress?: import("react").KeyboardEventHandler<HTMLButtonElement> | undefined;
    onKeyPressCapture?: import("react").KeyboardEventHandler<HTMLButtonElement> | undefined;
    onKeyUp?: import("react").KeyboardEventHandler<HTMLButtonElement> | undefined;
    onKeyUpCapture?: import("react").KeyboardEventHandler<HTMLButtonElement> | undefined;
    onAbort?: import("react").ReactEventHandler<HTMLButtonElement> | undefined;
    onAbortCapture?: import("react").ReactEventHandler<HTMLButtonElement> | undefined;
    onCanPlay?: import("react").ReactEventHandler<HTMLButtonElement> | undefined;
    onCanPlayCapture?: import("react").ReactEventHandler<HTMLButtonElement> | undefined;
    onCanPlayThrough?: import("react").ReactEventHandler<HTMLButtonElement> | undefined;
    onCanPlayThroughCapture?: import("react").ReactEventHandler<HTMLButtonElement> | undefined;
    onDurationChange?: import("react").ReactEventHandler<HTMLButtonElement> | undefined;
    onDurationChangeCapture?: import("react").ReactEventHandler<HTMLButtonElement> | undefined;
    onEmptied?: import("react").ReactEventHandler<HTMLButtonElement> | undefined;
    onEmptiedCapture?: import("react").ReactEventHandler<HTMLButtonElement> | undefined;
    onEncrypted?: import("react").ReactEventHandler<HTMLButtonElement> | undefined;
    onEncryptedCapture?: import("react").ReactEventHandler<HTMLButtonElement> | undefined;
    onEnded?: import("react").ReactEventHandler<HTMLButtonElement> | undefined;
    onEndedCapture?: import("react").ReactEventHandler<HTMLButtonElement> | undefined;
    onLoadedData?: import("react").ReactEventHandler<HTMLButtonElement> | undefined;
    onLoadedDataCapture?: import("react").ReactEventHandler<HTMLButtonElement> | undefined;
    onLoadedMetadata?: import("react").ReactEventHandler<HTMLButtonElement> | undefined;
    onLoadedMetadataCapture?: import("react").ReactEventHandler<HTMLButtonElement> | undefined;
    onLoadStart?: import("react").ReactEventHandler<HTMLButtonElement> | undefined;
    onLoadStartCapture?: import("react").ReactEventHandler<HTMLButtonElement> | undefined;
    onPause?: import("react").ReactEventHandler<HTMLButtonElement> | undefined;
    onPauseCapture?: import("react").ReactEventHandler<HTMLButtonElement> | undefined;
    onPlay?: import("react").ReactEventHandler<HTMLButtonElement> | undefined;
    onPlayCapture?: import("react").ReactEventHandler<HTMLButtonElement> | undefined;
    onPlaying?: import("react").ReactEventHandler<HTMLButtonElement> | undefined;
    onPlayingCapture?: import("react").ReactEventHandler<HTMLButtonElement> | undefined;
    onProgress?: import("react").ReactEventHandler<HTMLButtonElement> | undefined;
    onProgressCapture?: import("react").ReactEventHandler<HTMLButtonElement> | undefined;
    onRateChange?: import("react").ReactEventHandler<HTMLButtonElement> | undefined;
    onRateChangeCapture?: import("react").ReactEventHandler<HTMLButtonElement> | undefined;
    onSeeked?: import("react").ReactEventHandler<HTMLButtonElement> | undefined;
    onSeekedCapture?: import("react").ReactEventHandler<HTMLButtonElement> | undefined;
    onSeeking?: import("react").ReactEventHandler<HTMLButtonElement> | undefined;
    onSeekingCapture?: import("react").ReactEventHandler<HTMLButtonElement> | undefined;
    onStalled?: import("react").ReactEventHandler<HTMLButtonElement> | undefined;
    onStalledCapture?: import("react").ReactEventHandler<HTMLButtonElement> | undefined;
    onSuspend?: import("react").ReactEventHandler<HTMLButtonElement> | undefined;
    onSuspendCapture?: import("react").ReactEventHandler<HTMLButtonElement> | undefined;
    onTimeUpdate?: import("react").ReactEventHandler<HTMLButtonElement> | undefined;
    onTimeUpdateCapture?: import("react").ReactEventHandler<HTMLButtonElement> | undefined;
    onVolumeChange?: import("react").ReactEventHandler<HTMLButtonElement> | undefined;
    onVolumeChangeCapture?: import("react").ReactEventHandler<HTMLButtonElement> | undefined;
    onWaiting?: import("react").ReactEventHandler<HTMLButtonElement> | undefined;
    onWaitingCapture?: import("react").ReactEventHandler<HTMLButtonElement> | undefined;
    onAuxClick?: import("react").MouseEventHandler<HTMLButtonElement> | undefined;
    onAuxClickCapture?: import("react").MouseEventHandler<HTMLButtonElement> | undefined;
    onClick?: import("react").MouseEventHandler<HTMLButtonElement> | undefined;
    onClickCapture?: import("react").MouseEventHandler<HTMLButtonElement> | undefined;
    onContextMenu?: import("react").MouseEventHandler<HTMLButtonElement> | undefined;
    onContextMenuCapture?: import("react").MouseEventHandler<HTMLButtonElement> | undefined;
    onDoubleClick?: import("react").MouseEventHandler<HTMLButtonElement> | undefined;
    onDoubleClickCapture?: import("react").MouseEventHandler<HTMLButtonElement> | undefined;
    onDrag?: import("react").DragEventHandler<HTMLButtonElement> | undefined;
    onDragCapture?: import("react").DragEventHandler<HTMLButtonElement> | undefined;
    onDragEnd?: import("react").DragEventHandler<HTMLButtonElement> | undefined;
    onDragEndCapture?: import("react").DragEventHandler<HTMLButtonElement> | undefined;
    onDragEnter?: import("react").DragEventHandler<HTMLButtonElement> | undefined;
    onDragEnterCapture?: import("react").DragEventHandler<HTMLButtonElement> | undefined;
    onDragExit?: import("react").DragEventHandler<HTMLButtonElement> | undefined;
    onDragExitCapture?: import("react").DragEventHandler<HTMLButtonElement> | undefined;
    onDragLeave?: import("react").DragEventHandler<HTMLButtonElement> | undefined;
    onDragLeaveCapture?: import("react").DragEventHandler<HTMLButtonElement> | undefined;
    onDragOver?: import("react").DragEventHandler<HTMLButtonElement> | undefined;
    onDragOverCapture?: import("react").DragEventHandler<HTMLButtonElement> | undefined;
    onDragStart?: import("react").DragEventHandler<HTMLButtonElement> | undefined;
    onDragStartCapture?: import("react").DragEventHandler<HTMLButtonElement> | undefined;
    onDrop?: import("react").DragEventHandler<HTMLButtonElement> | undefined;
    onDropCapture?: import("react").DragEventHandler<HTMLButtonElement> | undefined;
    onMouseDown?: import("react").MouseEventHandler<HTMLButtonElement> | undefined;
    onMouseDownCapture?: import("react").MouseEventHandler<HTMLButtonElement> | undefined;
    onMouseEnter?: import("react").MouseEventHandler<HTMLButtonElement> | undefined;
    onMouseLeave?: import("react").MouseEventHandler<HTMLButtonElement> | undefined;
    onMouseMove?: import("react").MouseEventHandler<HTMLButtonElement> | undefined;
    onMouseMoveCapture?: import("react").MouseEventHandler<HTMLButtonElement> | undefined;
    onMouseOut?: import("react").MouseEventHandler<HTMLButtonElement> | undefined;
    onMouseOutCapture?: import("react").MouseEventHandler<HTMLButtonElement> | undefined;
    onMouseOver?: import("react").MouseEventHandler<HTMLButtonElement> | undefined;
    onMouseOverCapture?: import("react").MouseEventHandler<HTMLButtonElement> | undefined;
    onMouseUp?: import("react").MouseEventHandler<HTMLButtonElement> | undefined;
    onMouseUpCapture?: import("react").MouseEventHandler<HTMLButtonElement> | undefined;
    onSelect?: import("react").ReactEventHandler<HTMLButtonElement> | undefined;
    onSelectCapture?: import("react").ReactEventHandler<HTMLButtonElement> | undefined;
    onTouchCancel?: import("react").TouchEventHandler<HTMLButtonElement> | undefined;
    onTouchCancelCapture?: import("react").TouchEventHandler<HTMLButtonElement> | undefined;
    onTouchEnd?: import("react").TouchEventHandler<HTMLButtonElement> | undefined;
    onTouchEndCapture?: import("react").TouchEventHandler<HTMLButtonElement> | undefined;
    onTouchMove?: import("react").TouchEventHandler<HTMLButtonElement> | undefined;
    onTouchMoveCapture?: import("react").TouchEventHandler<HTMLButtonElement> | undefined;
    onTouchStart?: import("react").TouchEventHandler<HTMLButtonElement> | undefined;
    onTouchStartCapture?: import("react").TouchEventHandler<HTMLButtonElement> | undefined;
    onPointerDown?: import("react").PointerEventHandler<HTMLButtonElement> | undefined;
    onPointerDownCapture?: import("react").PointerEventHandler<HTMLButtonElement> | undefined;
    onPointerMove?: import("react").PointerEventHandler<HTMLButtonElement> | undefined;
    onPointerMoveCapture?: import("react").PointerEventHandler<HTMLButtonElement> | undefined;
    onPointerUp?: import("react").PointerEventHandler<HTMLButtonElement> | undefined;
    onPointerUpCapture?: import("react").PointerEventHandler<HTMLButtonElement> | undefined;
    onPointerCancel?: import("react").PointerEventHandler<HTMLButtonElement> | undefined;
    onPointerCancelCapture?: import("react").PointerEventHandler<HTMLButtonElement> | undefined;
    onPointerEnter?: import("react").PointerEventHandler<HTMLButtonElement> | undefined;
    onPointerLeave?: import("react").PointerEventHandler<HTMLButtonElement> | undefined;
    onPointerOver?: import("react").PointerEventHandler<HTMLButtonElement> | undefined;
    onPointerOverCapture?: import("react").PointerEventHandler<HTMLButtonElement> | undefined;
    onPointerOut?: import("react").PointerEventHandler<HTMLButtonElement> | undefined;
    onPointerOutCapture?: import("react").PointerEventHandler<HTMLButtonElement> | undefined;
    onGotPointerCapture?: import("react").PointerEventHandler<HTMLButtonElement> | undefined;
    onGotPointerCaptureCapture?: import("react").PointerEventHandler<HTMLButtonElement> | undefined;
    onLostPointerCapture?: import("react").PointerEventHandler<HTMLButtonElement> | undefined;
    onLostPointerCaptureCapture?: import("react").PointerEventHandler<HTMLButtonElement> | undefined;
    onScroll?: import("react").UIEventHandler<HTMLButtonElement> | undefined;
    onScrollCapture?: import("react").UIEventHandler<HTMLButtonElement> | undefined;
    onScrollEnd?: import("react").UIEventHandler<HTMLButtonElement> | undefined;
    onScrollEndCapture?: import("react").UIEventHandler<HTMLButtonElement> | undefined;
    onWheel?: import("react").WheelEventHandler<HTMLButtonElement> | undefined;
    onWheelCapture?: import("react").WheelEventHandler<HTMLButtonElement> | undefined;
    onAnimationStart?: import("react").AnimationEventHandler<HTMLButtonElement> | undefined;
    onAnimationStartCapture?: import("react").AnimationEventHandler<HTMLButtonElement> | undefined;
    onAnimationEnd?: import("react").AnimationEventHandler<HTMLButtonElement> | undefined;
    onAnimationEndCapture?: import("react").AnimationEventHandler<HTMLButtonElement> | undefined;
    onAnimationIteration?: import("react").AnimationEventHandler<HTMLButtonElement> | undefined;
    onAnimationIterationCapture?: import("react").AnimationEventHandler<HTMLButtonElement> | undefined;
    onToggle?: import("react").ToggleEventHandler<HTMLButtonElement> | undefined;
    onBeforeToggle?: import("react").ToggleEventHandler<HTMLButtonElement> | undefined;
    onTransitionCancel?: import("react").TransitionEventHandler<HTMLButtonElement> | undefined;
    onTransitionCancelCapture?: import("react").TransitionEventHandler<HTMLButtonElement> | undefined;
    onTransitionEnd?: import("react").TransitionEventHandler<HTMLButtonElement> | undefined;
    onTransitionEndCapture?: import("react").TransitionEventHandler<HTMLButtonElement> | undefined;
    onTransitionRun?: import("react").TransitionEventHandler<HTMLButtonElement> | undefined;
    onTransitionRunCapture?: import("react").TransitionEventHandler<HTMLButtonElement> | undefined;
    onTransitionStart?: import("react").TransitionEventHandler<HTMLButtonElement> | undefined;
    onTransitionStartCapture?: import("react").TransitionEventHandler<HTMLButtonElement> | undefined;
    hidden?: boolean | undefined | undefined;
    content?: string | undefined | undefined;
    disabled?: boolean | undefined | undefined;
    formAction?: string | ((formData: FormData) => void | Promise<void>) | undefined;
    formEncType?: string | undefined | undefined;
    formMethod?: string | undefined | undefined;
    formNoValidate?: boolean | undefined | undefined;
    formTarget?: string | undefined | undefined;
    defaultChecked?: boolean | undefined | undefined;
    defaultValue?: string | number | readonly string[] | undefined;
    suppressContentEditableWarning?: boolean | undefined | undefined;
    accessKey?: string | undefined | undefined;
    autoCapitalize?: "off" | "none" | "on" | "sentences" | "words" | "characters" | undefined | (string & {}) | undefined;
    autoFocus?: boolean | undefined | undefined;
    contentEditable?: "inherit" | (boolean | "false" | "true") | "plaintext-only" | undefined;
    contextMenu?: string | undefined | undefined;
    dir?: string | undefined | undefined;
    draggable?: (boolean | "false" | "true") | undefined;
    enterKeyHint?: "enter" | "done" | "go" | "next" | "previous" | "search" | "send" | undefined | undefined;
    spellCheck?: (boolean | "false" | "true") | undefined;
    translate?: "yes" | "no" | undefined | undefined;
    radioGroup?: string | undefined | undefined;
    about?: string | undefined | undefined;
    datatype?: string | undefined | undefined;
    inlist?: any;
    property?: string | undefined | undefined;
    rel?: string | undefined | undefined;
    resource?: string | undefined | undefined;
    rev?: string | undefined | undefined;
    typeof?: string | undefined | undefined;
    vocab?: string | undefined | undefined;
    autoCorrect?: string | undefined | undefined;
    autoSave?: string | undefined | undefined;
    itemProp?: string | undefined | undefined;
    itemScope?: boolean | undefined | undefined;
    itemType?: string | undefined | undefined;
    itemID?: string | undefined | undefined;
    itemRef?: string | undefined | undefined;
    results?: number | undefined | undefined;
    security?: string | undefined | undefined;
    unselectable?: "on" | "off" | undefined | undefined;
    popover?: "" | "auto" | "manual" | "hint" | undefined | undefined;
    popoverTargetAction?: "toggle" | "show" | "hide" | undefined | undefined;
    popoverTarget?: string | undefined | undefined;
    inert?: boolean | undefined | undefined;
    inputMode?: "none" | "text" | "tel" | "url" | "email" | "numeric" | "decimal" | "search" | undefined | undefined;
    is?: string | undefined | undefined;
    exportparts?: string | undefined | undefined;
    type: "button" | "reset" | "submit";
    className: string;
}, HTMLElement>;
export interface ExtBadgeProps {
    tone?: ExtTone;
    children?: ReactNode;
    className?: string;
}
/** Compact pill badge aligned with Linear Pad status and metadata chips. */
export declare function ExtBadge({ tone, children, className }: ExtBadgeProps): import("react").DetailedReactHTMLElement<{
    className: string;
}, HTMLElement>;
export interface ExtCalloutProps {
    tone?: ExtTone;
    title?: ReactNode;
    children?: ReactNode;
    className?: string;
}
/** Semantic callout banner for extension tips, warnings, and errors. */
export declare function ExtCallout({ tone, title, children, className }: ExtCalloutProps): import("react").DetailedReactHTMLElement<{
    role: "note" | "alert";
    className: string;
}, HTMLElement>;
export interface ExtInputProps extends InputHTMLAttributes<HTMLInputElement> {
    label?: string;
    hint?: string;
}
/** Labeled text input bound to Linear Pad form tokens. */
export declare function ExtInput({ label, hint, id, className, ...rest }: ExtInputProps): import("react").DetailedReactHTMLElement<InputHTMLAttributes<HTMLInputElement>, HTMLInputElement> | import("react").DetailedReactHTMLElement<{
    htmlFor: string | undefined;
    className: string;
}, HTMLElement>;
export interface ExtTextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
    label?: string;
    hint?: string;
}
/** Labeled multiline textarea bound to Linear Pad form tokens. */
export declare function ExtTextarea({ label, hint, id, className, rows, ...rest }: ExtTextareaProps): import("react").DetailedReactHTMLElement<{
    autoComplete?: string | undefined;
    cols?: number | undefined;
    dirName?: string | undefined;
    disabled?: boolean | undefined;
    form?: string | undefined;
    maxLength?: number | undefined;
    minLength?: number | undefined;
    name?: string | undefined;
    placeholder?: string | undefined;
    readOnly?: boolean | undefined;
    required?: boolean | undefined;
    value?: string | readonly string[] | number | undefined;
    wrap?: string | undefined;
    onChange?: import("react").ChangeEventHandler<HTMLTextAreaElement, HTMLTextAreaElement> | undefined;
    defaultChecked?: boolean | undefined;
    defaultValue?: string | number | readonly string[] | undefined;
    suppressContentEditableWarning?: boolean | undefined;
    suppressHydrationWarning?: boolean | undefined;
    accessKey?: string | undefined;
    autoCapitalize?: "off" | "none" | "on" | "sentences" | "words" | "characters" | undefined | (string & {});
    autoFocus?: boolean | undefined;
    contentEditable?: (boolean | "false" | "true") | "inherit" | "plaintext-only" | undefined;
    contextMenu?: string | undefined;
    dir?: string | undefined;
    draggable?: (boolean | "false" | "true") | undefined;
    enterKeyHint?: "enter" | "done" | "go" | "next" | "previous" | "search" | "send" | undefined;
    hidden?: boolean | undefined;
    lang?: string | undefined;
    nonce?: string | undefined;
    slot?: string | undefined;
    spellCheck?: (boolean | "false" | "true") | undefined;
    style?: import("react").CSSProperties | undefined;
    tabIndex?: number | undefined;
    title?: string | undefined;
    translate?: "yes" | "no" | undefined;
    radioGroup?: string | undefined;
    role?: import("react").AriaRole | undefined;
    about?: string | undefined;
    content?: string | undefined;
    datatype?: string | undefined;
    inlist?: any;
    prefix?: string | undefined;
    property?: string | undefined;
    rel?: string | undefined;
    resource?: string | undefined;
    rev?: string | undefined;
    typeof?: string | undefined;
    vocab?: string | undefined;
    autoCorrect?: string | undefined;
    autoSave?: string | undefined;
    color?: string | undefined;
    itemProp?: string | undefined;
    itemScope?: boolean | undefined;
    itemType?: string | undefined;
    itemID?: string | undefined;
    itemRef?: string | undefined;
    results?: number | undefined;
    security?: string | undefined;
    unselectable?: "on" | "off" | undefined;
    popover?: "" | "auto" | "manual" | "hint" | undefined;
    popoverTargetAction?: "toggle" | "show" | "hide" | undefined;
    popoverTarget?: string | undefined;
    inert?: boolean | undefined;
    inputMode?: "none" | "text" | "tel" | "url" | "email" | "numeric" | "decimal" | "search" | undefined;
    is?: string | undefined;
    exportparts?: string | undefined;
    part?: string | undefined;
    "aria-activedescendant"?: string | undefined;
    "aria-atomic"?: (boolean | "false" | "true") | undefined;
    "aria-autocomplete"?: "none" | "inline" | "list" | "both" | undefined;
    "aria-braillelabel"?: string | undefined;
    "aria-brailleroledescription"?: string | undefined;
    "aria-busy"?: (boolean | "false" | "true") | undefined;
    "aria-checked"?: boolean | "false" | "mixed" | "true" | undefined;
    "aria-colcount"?: number | undefined;
    "aria-colindex"?: number | undefined;
    "aria-colindextext"?: string | undefined;
    "aria-colspan"?: number | undefined;
    "aria-controls"?: string | undefined;
    "aria-current"?: boolean | "false" | "true" | "page" | "step" | "location" | "date" | "time" | undefined;
    "aria-describedby"?: string | undefined;
    "aria-description"?: string | undefined;
    "aria-details"?: string | undefined;
    "aria-disabled"?: (boolean | "false" | "true") | undefined;
    "aria-dropeffect"?: "none" | "copy" | "execute" | "link" | "move" | "popup" | undefined;
    "aria-errormessage"?: string | undefined;
    "aria-expanded"?: (boolean | "false" | "true") | undefined;
    "aria-flowto"?: string | undefined;
    "aria-grabbed"?: (boolean | "false" | "true") | undefined;
    "aria-haspopup"?: boolean | "false" | "true" | "menu" | "listbox" | "tree" | "grid" | "dialog" | undefined;
    "aria-hidden"?: (boolean | "false" | "true") | undefined;
    "aria-invalid"?: boolean | "false" | "true" | "grammar" | "spelling" | undefined;
    "aria-keyshortcuts"?: string | undefined;
    "aria-label"?: string | undefined;
    "aria-labelledby"?: string | undefined;
    "aria-level"?: number | undefined;
    "aria-live"?: "off" | "assertive" | "polite" | undefined;
    "aria-modal"?: (boolean | "false" | "true") | undefined;
    "aria-multiline"?: (boolean | "false" | "true") | undefined;
    "aria-multiselectable"?: (boolean | "false" | "true") | undefined;
    "aria-orientation"?: "horizontal" | "vertical" | undefined;
    "aria-owns"?: string | undefined;
    "aria-placeholder"?: string | undefined;
    "aria-posinset"?: number | undefined;
    "aria-pressed"?: boolean | "false" | "mixed" | "true" | undefined;
    "aria-readonly"?: (boolean | "false" | "true") | undefined;
    "aria-relevant"?: "additions" | "additions removals" | "additions text" | "all" | "removals" | "removals additions" | "removals text" | "text" | "text additions" | "text removals" | undefined;
    "aria-required"?: (boolean | "false" | "true") | undefined;
    "aria-roledescription"?: string | undefined;
    "aria-rowcount"?: number | undefined;
    "aria-rowindex"?: number | undefined;
    "aria-rowindextext"?: string | undefined;
    "aria-rowspan"?: number | undefined;
    "aria-selected"?: (boolean | "false" | "true") | undefined;
    "aria-setsize"?: number | undefined;
    "aria-sort"?: "none" | "ascending" | "descending" | "other" | undefined;
    "aria-valuemax"?: number | undefined;
    "aria-valuemin"?: number | undefined;
    "aria-valuenow"?: number | undefined;
    "aria-valuetext"?: string | undefined;
    children?: ReactNode | undefined;
    dangerouslySetInnerHTML?: {
        __html: string | TrustedHTML;
    } | undefined;
    onCopy?: import("react").ClipboardEventHandler<HTMLTextAreaElement> | undefined;
    onCopyCapture?: import("react").ClipboardEventHandler<HTMLTextAreaElement> | undefined;
    onCut?: import("react").ClipboardEventHandler<HTMLTextAreaElement> | undefined;
    onCutCapture?: import("react").ClipboardEventHandler<HTMLTextAreaElement> | undefined;
    onPaste?: import("react").ClipboardEventHandler<HTMLTextAreaElement> | undefined;
    onPasteCapture?: import("react").ClipboardEventHandler<HTMLTextAreaElement> | undefined;
    onCompositionEnd?: import("react").CompositionEventHandler<HTMLTextAreaElement> | undefined;
    onCompositionEndCapture?: import("react").CompositionEventHandler<HTMLTextAreaElement> | undefined;
    onCompositionStart?: import("react").CompositionEventHandler<HTMLTextAreaElement> | undefined;
    onCompositionStartCapture?: import("react").CompositionEventHandler<HTMLTextAreaElement> | undefined;
    onCompositionUpdate?: import("react").CompositionEventHandler<HTMLTextAreaElement> | undefined;
    onCompositionUpdateCapture?: import("react").CompositionEventHandler<HTMLTextAreaElement> | undefined;
    onFocus?: import("react").FocusEventHandler<HTMLTextAreaElement> | undefined;
    onFocusCapture?: import("react").FocusEventHandler<HTMLTextAreaElement> | undefined;
    onBlur?: import("react").FocusEventHandler<HTMLTextAreaElement> | undefined;
    onBlurCapture?: import("react").FocusEventHandler<HTMLTextAreaElement> | undefined;
    onChangeCapture?: import("react").ChangeEventHandler<HTMLTextAreaElement, Element> | undefined;
    onBeforeInput?: import("react").InputEventHandler<HTMLTextAreaElement> | undefined;
    onBeforeInputCapture?: import("react").InputEventHandler<HTMLTextAreaElement> | undefined;
    onInput?: import("react").InputEventHandler<HTMLTextAreaElement> | undefined;
    onInputCapture?: import("react").InputEventHandler<HTMLTextAreaElement> | undefined;
    onReset?: import("react").ReactEventHandler<HTMLTextAreaElement> | undefined;
    onResetCapture?: import("react").ReactEventHandler<HTMLTextAreaElement> | undefined;
    onSubmit?: import("react").SubmitEventHandler<HTMLTextAreaElement> | undefined;
    onSubmitCapture?: import("react").SubmitEventHandler<HTMLTextAreaElement> | undefined;
    onInvalid?: import("react").ReactEventHandler<HTMLTextAreaElement> | undefined;
    onInvalidCapture?: import("react").ReactEventHandler<HTMLTextAreaElement> | undefined;
    onLoad?: import("react").ReactEventHandler<HTMLTextAreaElement> | undefined;
    onLoadCapture?: import("react").ReactEventHandler<HTMLTextAreaElement> | undefined;
    onError?: import("react").ReactEventHandler<HTMLTextAreaElement> | undefined;
    onErrorCapture?: import("react").ReactEventHandler<HTMLTextAreaElement> | undefined;
    onKeyDown?: import("react").KeyboardEventHandler<HTMLTextAreaElement> | undefined;
    onKeyDownCapture?: import("react").KeyboardEventHandler<HTMLTextAreaElement> | undefined;
    onKeyPress?: import("react").KeyboardEventHandler<HTMLTextAreaElement> | undefined;
    onKeyPressCapture?: import("react").KeyboardEventHandler<HTMLTextAreaElement> | undefined;
    onKeyUp?: import("react").KeyboardEventHandler<HTMLTextAreaElement> | undefined;
    onKeyUpCapture?: import("react").KeyboardEventHandler<HTMLTextAreaElement> | undefined;
    onAbort?: import("react").ReactEventHandler<HTMLTextAreaElement> | undefined;
    onAbortCapture?: import("react").ReactEventHandler<HTMLTextAreaElement> | undefined;
    onCanPlay?: import("react").ReactEventHandler<HTMLTextAreaElement> | undefined;
    onCanPlayCapture?: import("react").ReactEventHandler<HTMLTextAreaElement> | undefined;
    onCanPlayThrough?: import("react").ReactEventHandler<HTMLTextAreaElement> | undefined;
    onCanPlayThroughCapture?: import("react").ReactEventHandler<HTMLTextAreaElement> | undefined;
    onDurationChange?: import("react").ReactEventHandler<HTMLTextAreaElement> | undefined;
    onDurationChangeCapture?: import("react").ReactEventHandler<HTMLTextAreaElement> | undefined;
    onEmptied?: import("react").ReactEventHandler<HTMLTextAreaElement> | undefined;
    onEmptiedCapture?: import("react").ReactEventHandler<HTMLTextAreaElement> | undefined;
    onEncrypted?: import("react").ReactEventHandler<HTMLTextAreaElement> | undefined;
    onEncryptedCapture?: import("react").ReactEventHandler<HTMLTextAreaElement> | undefined;
    onEnded?: import("react").ReactEventHandler<HTMLTextAreaElement> | undefined;
    onEndedCapture?: import("react").ReactEventHandler<HTMLTextAreaElement> | undefined;
    onLoadedData?: import("react").ReactEventHandler<HTMLTextAreaElement> | undefined;
    onLoadedDataCapture?: import("react").ReactEventHandler<HTMLTextAreaElement> | undefined;
    onLoadedMetadata?: import("react").ReactEventHandler<HTMLTextAreaElement> | undefined;
    onLoadedMetadataCapture?: import("react").ReactEventHandler<HTMLTextAreaElement> | undefined;
    onLoadStart?: import("react").ReactEventHandler<HTMLTextAreaElement> | undefined;
    onLoadStartCapture?: import("react").ReactEventHandler<HTMLTextAreaElement> | undefined;
    onPause?: import("react").ReactEventHandler<HTMLTextAreaElement> | undefined;
    onPauseCapture?: import("react").ReactEventHandler<HTMLTextAreaElement> | undefined;
    onPlay?: import("react").ReactEventHandler<HTMLTextAreaElement> | undefined;
    onPlayCapture?: import("react").ReactEventHandler<HTMLTextAreaElement> | undefined;
    onPlaying?: import("react").ReactEventHandler<HTMLTextAreaElement> | undefined;
    onPlayingCapture?: import("react").ReactEventHandler<HTMLTextAreaElement> | undefined;
    onProgress?: import("react").ReactEventHandler<HTMLTextAreaElement> | undefined;
    onProgressCapture?: import("react").ReactEventHandler<HTMLTextAreaElement> | undefined;
    onRateChange?: import("react").ReactEventHandler<HTMLTextAreaElement> | undefined;
    onRateChangeCapture?: import("react").ReactEventHandler<HTMLTextAreaElement> | undefined;
    onSeeked?: import("react").ReactEventHandler<HTMLTextAreaElement> | undefined;
    onSeekedCapture?: import("react").ReactEventHandler<HTMLTextAreaElement> | undefined;
    onSeeking?: import("react").ReactEventHandler<HTMLTextAreaElement> | undefined;
    onSeekingCapture?: import("react").ReactEventHandler<HTMLTextAreaElement> | undefined;
    onStalled?: import("react").ReactEventHandler<HTMLTextAreaElement> | undefined;
    onStalledCapture?: import("react").ReactEventHandler<HTMLTextAreaElement> | undefined;
    onSuspend?: import("react").ReactEventHandler<HTMLTextAreaElement> | undefined;
    onSuspendCapture?: import("react").ReactEventHandler<HTMLTextAreaElement> | undefined;
    onTimeUpdate?: import("react").ReactEventHandler<HTMLTextAreaElement> | undefined;
    onTimeUpdateCapture?: import("react").ReactEventHandler<HTMLTextAreaElement> | undefined;
    onVolumeChange?: import("react").ReactEventHandler<HTMLTextAreaElement> | undefined;
    onVolumeChangeCapture?: import("react").ReactEventHandler<HTMLTextAreaElement> | undefined;
    onWaiting?: import("react").ReactEventHandler<HTMLTextAreaElement> | undefined;
    onWaitingCapture?: import("react").ReactEventHandler<HTMLTextAreaElement> | undefined;
    onAuxClick?: import("react").MouseEventHandler<HTMLTextAreaElement> | undefined;
    onAuxClickCapture?: import("react").MouseEventHandler<HTMLTextAreaElement> | undefined;
    onClick?: import("react").MouseEventHandler<HTMLTextAreaElement> | undefined;
    onClickCapture?: import("react").MouseEventHandler<HTMLTextAreaElement> | undefined;
    onContextMenu?: import("react").MouseEventHandler<HTMLTextAreaElement> | undefined;
    onContextMenuCapture?: import("react").MouseEventHandler<HTMLTextAreaElement> | undefined;
    onDoubleClick?: import("react").MouseEventHandler<HTMLTextAreaElement> | undefined;
    onDoubleClickCapture?: import("react").MouseEventHandler<HTMLTextAreaElement> | undefined;
    onDrag?: import("react").DragEventHandler<HTMLTextAreaElement> | undefined;
    onDragCapture?: import("react").DragEventHandler<HTMLTextAreaElement> | undefined;
    onDragEnd?: import("react").DragEventHandler<HTMLTextAreaElement> | undefined;
    onDragEndCapture?: import("react").DragEventHandler<HTMLTextAreaElement> | undefined;
    onDragEnter?: import("react").DragEventHandler<HTMLTextAreaElement> | undefined;
    onDragEnterCapture?: import("react").DragEventHandler<HTMLTextAreaElement> | undefined;
    onDragExit?: import("react").DragEventHandler<HTMLTextAreaElement> | undefined;
    onDragExitCapture?: import("react").DragEventHandler<HTMLTextAreaElement> | undefined;
    onDragLeave?: import("react").DragEventHandler<HTMLTextAreaElement> | undefined;
    onDragLeaveCapture?: import("react").DragEventHandler<HTMLTextAreaElement> | undefined;
    onDragOver?: import("react").DragEventHandler<HTMLTextAreaElement> | undefined;
    onDragOverCapture?: import("react").DragEventHandler<HTMLTextAreaElement> | undefined;
    onDragStart?: import("react").DragEventHandler<HTMLTextAreaElement> | undefined;
    onDragStartCapture?: import("react").DragEventHandler<HTMLTextAreaElement> | undefined;
    onDrop?: import("react").DragEventHandler<HTMLTextAreaElement> | undefined;
    onDropCapture?: import("react").DragEventHandler<HTMLTextAreaElement> | undefined;
    onMouseDown?: import("react").MouseEventHandler<HTMLTextAreaElement> | undefined;
    onMouseDownCapture?: import("react").MouseEventHandler<HTMLTextAreaElement> | undefined;
    onMouseEnter?: import("react").MouseEventHandler<HTMLTextAreaElement> | undefined;
    onMouseLeave?: import("react").MouseEventHandler<HTMLTextAreaElement> | undefined;
    onMouseMove?: import("react").MouseEventHandler<HTMLTextAreaElement> | undefined;
    onMouseMoveCapture?: import("react").MouseEventHandler<HTMLTextAreaElement> | undefined;
    onMouseOut?: import("react").MouseEventHandler<HTMLTextAreaElement> | undefined;
    onMouseOutCapture?: import("react").MouseEventHandler<HTMLTextAreaElement> | undefined;
    onMouseOver?: import("react").MouseEventHandler<HTMLTextAreaElement> | undefined;
    onMouseOverCapture?: import("react").MouseEventHandler<HTMLTextAreaElement> | undefined;
    onMouseUp?: import("react").MouseEventHandler<HTMLTextAreaElement> | undefined;
    onMouseUpCapture?: import("react").MouseEventHandler<HTMLTextAreaElement> | undefined;
    onSelect?: import("react").ReactEventHandler<HTMLTextAreaElement> | undefined;
    onSelectCapture?: import("react").ReactEventHandler<HTMLTextAreaElement> | undefined;
    onTouchCancel?: import("react").TouchEventHandler<HTMLTextAreaElement> | undefined;
    onTouchCancelCapture?: import("react").TouchEventHandler<HTMLTextAreaElement> | undefined;
    onTouchEnd?: import("react").TouchEventHandler<HTMLTextAreaElement> | undefined;
    onTouchEndCapture?: import("react").TouchEventHandler<HTMLTextAreaElement> | undefined;
    onTouchMove?: import("react").TouchEventHandler<HTMLTextAreaElement> | undefined;
    onTouchMoveCapture?: import("react").TouchEventHandler<HTMLTextAreaElement> | undefined;
    onTouchStart?: import("react").TouchEventHandler<HTMLTextAreaElement> | undefined;
    onTouchStartCapture?: import("react").TouchEventHandler<HTMLTextAreaElement> | undefined;
    onPointerDown?: import("react").PointerEventHandler<HTMLTextAreaElement> | undefined;
    onPointerDownCapture?: import("react").PointerEventHandler<HTMLTextAreaElement> | undefined;
    onPointerMove?: import("react").PointerEventHandler<HTMLTextAreaElement> | undefined;
    onPointerMoveCapture?: import("react").PointerEventHandler<HTMLTextAreaElement> | undefined;
    onPointerUp?: import("react").PointerEventHandler<HTMLTextAreaElement> | undefined;
    onPointerUpCapture?: import("react").PointerEventHandler<HTMLTextAreaElement> | undefined;
    onPointerCancel?: import("react").PointerEventHandler<HTMLTextAreaElement> | undefined;
    onPointerCancelCapture?: import("react").PointerEventHandler<HTMLTextAreaElement> | undefined;
    onPointerEnter?: import("react").PointerEventHandler<HTMLTextAreaElement> | undefined;
    onPointerLeave?: import("react").PointerEventHandler<HTMLTextAreaElement> | undefined;
    onPointerOver?: import("react").PointerEventHandler<HTMLTextAreaElement> | undefined;
    onPointerOverCapture?: import("react").PointerEventHandler<HTMLTextAreaElement> | undefined;
    onPointerOut?: import("react").PointerEventHandler<HTMLTextAreaElement> | undefined;
    onPointerOutCapture?: import("react").PointerEventHandler<HTMLTextAreaElement> | undefined;
    onGotPointerCapture?: import("react").PointerEventHandler<HTMLTextAreaElement> | undefined;
    onGotPointerCaptureCapture?: import("react").PointerEventHandler<HTMLTextAreaElement> | undefined;
    onLostPointerCapture?: import("react").PointerEventHandler<HTMLTextAreaElement> | undefined;
    onLostPointerCaptureCapture?: import("react").PointerEventHandler<HTMLTextAreaElement> | undefined;
    onScroll?: import("react").UIEventHandler<HTMLTextAreaElement> | undefined;
    onScrollCapture?: import("react").UIEventHandler<HTMLTextAreaElement> | undefined;
    onScrollEnd?: import("react").UIEventHandler<HTMLTextAreaElement> | undefined;
    onScrollEndCapture?: import("react").UIEventHandler<HTMLTextAreaElement> | undefined;
    onWheel?: import("react").WheelEventHandler<HTMLTextAreaElement> | undefined;
    onWheelCapture?: import("react").WheelEventHandler<HTMLTextAreaElement> | undefined;
    onAnimationStart?: import("react").AnimationEventHandler<HTMLTextAreaElement> | undefined;
    onAnimationStartCapture?: import("react").AnimationEventHandler<HTMLTextAreaElement> | undefined;
    onAnimationEnd?: import("react").AnimationEventHandler<HTMLTextAreaElement> | undefined;
    onAnimationEndCapture?: import("react").AnimationEventHandler<HTMLTextAreaElement> | undefined;
    onAnimationIteration?: import("react").AnimationEventHandler<HTMLTextAreaElement> | undefined;
    onAnimationIterationCapture?: import("react").AnimationEventHandler<HTMLTextAreaElement> | undefined;
    onToggle?: import("react").ToggleEventHandler<HTMLTextAreaElement> | undefined;
    onBeforeToggle?: import("react").ToggleEventHandler<HTMLTextAreaElement> | undefined;
    onTransitionCancel?: import("react").TransitionEventHandler<HTMLTextAreaElement> | undefined;
    onTransitionCancelCapture?: import("react").TransitionEventHandler<HTMLTextAreaElement> | undefined;
    onTransitionEnd?: import("react").TransitionEventHandler<HTMLTextAreaElement> | undefined;
    onTransitionEndCapture?: import("react").TransitionEventHandler<HTMLTextAreaElement> | undefined;
    onTransitionRun?: import("react").TransitionEventHandler<HTMLTextAreaElement> | undefined;
    onTransitionRunCapture?: import("react").TransitionEventHandler<HTMLTextAreaElement> | undefined;
    onTransitionStart?: import("react").TransitionEventHandler<HTMLTextAreaElement> | undefined;
    onTransitionStartCapture?: import("react").TransitionEventHandler<HTMLTextAreaElement> | undefined;
    id: string | undefined;
    rows: number;
    className: string;
}, HTMLElement> | import("react").DetailedReactHTMLElement<{
    htmlFor: string | undefined;
    className: string;
}, HTMLElement>;
export interface ExtSelectOption {
    value: string;
    label: string;
}
export interface ExtSelectProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'children'> {
    label?: string;
    options: readonly ExtSelectOption[];
}
/** Labeled select input bound to Linear Pad form tokens. */
export declare function ExtSelect({ label, id, options, className, ...rest }: ExtSelectProps): import("react").DetailedReactHTMLElement<{
    form?: string | undefined | undefined;
    slot?: string | undefined | undefined;
    style?: import("react").CSSProperties | undefined;
    title?: string | undefined | undefined;
    value?: string | number | readonly string[] | undefined;
    suppressHydrationWarning?: boolean | undefined | undefined;
    color?: string | undefined | undefined;
    lang?: string | undefined | undefined;
    name?: string | undefined | undefined;
    nonce?: string | undefined | undefined;
    part?: string | undefined | undefined;
    role?: import("react").AriaRole | undefined;
    tabIndex?: number | undefined | undefined;
    "aria-activedescendant"?: string | undefined | undefined;
    "aria-atomic"?: (boolean | "false" | "true") | undefined;
    "aria-autocomplete"?: "none" | "inline" | "list" | "both" | undefined | undefined;
    "aria-braillelabel"?: string | undefined | undefined;
    "aria-brailleroledescription"?: string | undefined | undefined;
    "aria-busy"?: (boolean | "false" | "true") | undefined;
    "aria-checked"?: boolean | "false" | "mixed" | "true" | undefined | undefined;
    "aria-colcount"?: number | undefined | undefined;
    "aria-colindex"?: number | undefined | undefined;
    "aria-colindextext"?: string | undefined | undefined;
    "aria-colspan"?: number | undefined | undefined;
    "aria-controls"?: string | undefined | undefined;
    "aria-current"?: boolean | "false" | "true" | "page" | "step" | "location" | "date" | "time" | undefined | undefined;
    "aria-describedby"?: string | undefined | undefined;
    "aria-description"?: string | undefined | undefined;
    "aria-details"?: string | undefined | undefined;
    "aria-disabled"?: (boolean | "false" | "true") | undefined;
    "aria-dropeffect"?: "none" | "copy" | "execute" | "link" | "move" | "popup" | undefined | undefined;
    "aria-errormessage"?: string | undefined | undefined;
    "aria-expanded"?: (boolean | "false" | "true") | undefined;
    "aria-flowto"?: string | undefined | undefined;
    "aria-grabbed"?: (boolean | "false" | "true") | undefined;
    "aria-haspopup"?: boolean | "false" | "true" | "menu" | "listbox" | "tree" | "grid" | "dialog" | undefined | undefined;
    "aria-hidden"?: (boolean | "false" | "true") | undefined;
    "aria-invalid"?: boolean | "false" | "true" | "grammar" | "spelling" | undefined | undefined;
    "aria-keyshortcuts"?: string | undefined | undefined;
    "aria-label"?: string | undefined | undefined;
    "aria-labelledby"?: string | undefined | undefined;
    "aria-level"?: number | undefined | undefined;
    "aria-live"?: "off" | "assertive" | "polite" | undefined | undefined;
    "aria-modal"?: (boolean | "false" | "true") | undefined;
    "aria-multiline"?: (boolean | "false" | "true") | undefined;
    "aria-multiselectable"?: (boolean | "false" | "true") | undefined;
    "aria-orientation"?: "horizontal" | "vertical" | undefined | undefined;
    "aria-owns"?: string | undefined | undefined;
    "aria-placeholder"?: string | undefined | undefined;
    "aria-posinset"?: number | undefined | undefined;
    "aria-pressed"?: boolean | "false" | "mixed" | "true" | undefined | undefined;
    "aria-readonly"?: (boolean | "false" | "true") | undefined;
    "aria-relevant"?: "additions" | "additions removals" | "additions text" | "all" | "removals" | "removals additions" | "removals text" | "text" | "text additions" | "text removals" | undefined | undefined;
    "aria-required"?: (boolean | "false" | "true") | undefined;
    "aria-roledescription"?: string | undefined | undefined;
    "aria-rowcount"?: number | undefined | undefined;
    "aria-rowindex"?: number | undefined | undefined;
    "aria-rowindextext"?: string | undefined | undefined;
    "aria-rowspan"?: number | undefined | undefined;
    "aria-selected"?: (boolean | "false" | "true") | undefined;
    "aria-setsize"?: number | undefined | undefined;
    "aria-sort"?: "none" | "ascending" | "descending" | "other" | undefined | undefined;
    "aria-valuemax"?: number | undefined | undefined;
    "aria-valuemin"?: number | undefined | undefined;
    "aria-valuenow"?: number | undefined | undefined;
    "aria-valuetext"?: string | undefined | undefined;
    dangerouslySetInnerHTML?: {
        __html: string | TrustedHTML;
    } | undefined | undefined;
    onCopy?: import("react").ClipboardEventHandler<HTMLSelectElement> | undefined;
    onCopyCapture?: import("react").ClipboardEventHandler<HTMLSelectElement> | undefined;
    onCut?: import("react").ClipboardEventHandler<HTMLSelectElement> | undefined;
    onCutCapture?: import("react").ClipboardEventHandler<HTMLSelectElement> | undefined;
    onPaste?: import("react").ClipboardEventHandler<HTMLSelectElement> | undefined;
    onPasteCapture?: import("react").ClipboardEventHandler<HTMLSelectElement> | undefined;
    onCompositionEnd?: import("react").CompositionEventHandler<HTMLSelectElement> | undefined;
    onCompositionEndCapture?: import("react").CompositionEventHandler<HTMLSelectElement> | undefined;
    onCompositionStart?: import("react").CompositionEventHandler<HTMLSelectElement> | undefined;
    onCompositionStartCapture?: import("react").CompositionEventHandler<HTMLSelectElement> | undefined;
    onCompositionUpdate?: import("react").CompositionEventHandler<HTMLSelectElement> | undefined;
    onCompositionUpdateCapture?: import("react").CompositionEventHandler<HTMLSelectElement> | undefined;
    onFocus?: import("react").FocusEventHandler<HTMLSelectElement> | undefined;
    onFocusCapture?: import("react").FocusEventHandler<HTMLSelectElement> | undefined;
    onBlur?: import("react").FocusEventHandler<HTMLSelectElement> | undefined;
    onBlurCapture?: import("react").FocusEventHandler<HTMLSelectElement> | undefined;
    onChange?: import("react").ChangeEventHandler<HTMLSelectElement, HTMLSelectElement> | undefined;
    onChangeCapture?: import("react").ChangeEventHandler<HTMLSelectElement, Element> | undefined;
    onBeforeInput?: import("react").InputEventHandler<HTMLSelectElement> | undefined;
    onBeforeInputCapture?: import("react").InputEventHandler<HTMLSelectElement> | undefined;
    onInput?: import("react").InputEventHandler<HTMLSelectElement> | undefined;
    onInputCapture?: import("react").InputEventHandler<HTMLSelectElement> | undefined;
    onReset?: import("react").ReactEventHandler<HTMLSelectElement> | undefined;
    onResetCapture?: import("react").ReactEventHandler<HTMLSelectElement> | undefined;
    onSubmit?: import("react").SubmitEventHandler<HTMLSelectElement> | undefined;
    onSubmitCapture?: import("react").SubmitEventHandler<HTMLSelectElement> | undefined;
    onInvalid?: import("react").ReactEventHandler<HTMLSelectElement> | undefined;
    onInvalidCapture?: import("react").ReactEventHandler<HTMLSelectElement> | undefined;
    onLoad?: import("react").ReactEventHandler<HTMLSelectElement> | undefined;
    onLoadCapture?: import("react").ReactEventHandler<HTMLSelectElement> | undefined;
    onError?: import("react").ReactEventHandler<HTMLSelectElement> | undefined;
    onErrorCapture?: import("react").ReactEventHandler<HTMLSelectElement> | undefined;
    onKeyDown?: import("react").KeyboardEventHandler<HTMLSelectElement> | undefined;
    onKeyDownCapture?: import("react").KeyboardEventHandler<HTMLSelectElement> | undefined;
    onKeyPress?: import("react").KeyboardEventHandler<HTMLSelectElement> | undefined;
    onKeyPressCapture?: import("react").KeyboardEventHandler<HTMLSelectElement> | undefined;
    onKeyUp?: import("react").KeyboardEventHandler<HTMLSelectElement> | undefined;
    onKeyUpCapture?: import("react").KeyboardEventHandler<HTMLSelectElement> | undefined;
    onAbort?: import("react").ReactEventHandler<HTMLSelectElement> | undefined;
    onAbortCapture?: import("react").ReactEventHandler<HTMLSelectElement> | undefined;
    onCanPlay?: import("react").ReactEventHandler<HTMLSelectElement> | undefined;
    onCanPlayCapture?: import("react").ReactEventHandler<HTMLSelectElement> | undefined;
    onCanPlayThrough?: import("react").ReactEventHandler<HTMLSelectElement> | undefined;
    onCanPlayThroughCapture?: import("react").ReactEventHandler<HTMLSelectElement> | undefined;
    onDurationChange?: import("react").ReactEventHandler<HTMLSelectElement> | undefined;
    onDurationChangeCapture?: import("react").ReactEventHandler<HTMLSelectElement> | undefined;
    onEmptied?: import("react").ReactEventHandler<HTMLSelectElement> | undefined;
    onEmptiedCapture?: import("react").ReactEventHandler<HTMLSelectElement> | undefined;
    onEncrypted?: import("react").ReactEventHandler<HTMLSelectElement> | undefined;
    onEncryptedCapture?: import("react").ReactEventHandler<HTMLSelectElement> | undefined;
    onEnded?: import("react").ReactEventHandler<HTMLSelectElement> | undefined;
    onEndedCapture?: import("react").ReactEventHandler<HTMLSelectElement> | undefined;
    onLoadedData?: import("react").ReactEventHandler<HTMLSelectElement> | undefined;
    onLoadedDataCapture?: import("react").ReactEventHandler<HTMLSelectElement> | undefined;
    onLoadedMetadata?: import("react").ReactEventHandler<HTMLSelectElement> | undefined;
    onLoadedMetadataCapture?: import("react").ReactEventHandler<HTMLSelectElement> | undefined;
    onLoadStart?: import("react").ReactEventHandler<HTMLSelectElement> | undefined;
    onLoadStartCapture?: import("react").ReactEventHandler<HTMLSelectElement> | undefined;
    onPause?: import("react").ReactEventHandler<HTMLSelectElement> | undefined;
    onPauseCapture?: import("react").ReactEventHandler<HTMLSelectElement> | undefined;
    onPlay?: import("react").ReactEventHandler<HTMLSelectElement> | undefined;
    onPlayCapture?: import("react").ReactEventHandler<HTMLSelectElement> | undefined;
    onPlaying?: import("react").ReactEventHandler<HTMLSelectElement> | undefined;
    onPlayingCapture?: import("react").ReactEventHandler<HTMLSelectElement> | undefined;
    onProgress?: import("react").ReactEventHandler<HTMLSelectElement> | undefined;
    onProgressCapture?: import("react").ReactEventHandler<HTMLSelectElement> | undefined;
    onRateChange?: import("react").ReactEventHandler<HTMLSelectElement> | undefined;
    onRateChangeCapture?: import("react").ReactEventHandler<HTMLSelectElement> | undefined;
    onSeeked?: import("react").ReactEventHandler<HTMLSelectElement> | undefined;
    onSeekedCapture?: import("react").ReactEventHandler<HTMLSelectElement> | undefined;
    onSeeking?: import("react").ReactEventHandler<HTMLSelectElement> | undefined;
    onSeekingCapture?: import("react").ReactEventHandler<HTMLSelectElement> | undefined;
    onStalled?: import("react").ReactEventHandler<HTMLSelectElement> | undefined;
    onStalledCapture?: import("react").ReactEventHandler<HTMLSelectElement> | undefined;
    onSuspend?: import("react").ReactEventHandler<HTMLSelectElement> | undefined;
    onSuspendCapture?: import("react").ReactEventHandler<HTMLSelectElement> | undefined;
    onTimeUpdate?: import("react").ReactEventHandler<HTMLSelectElement> | undefined;
    onTimeUpdateCapture?: import("react").ReactEventHandler<HTMLSelectElement> | undefined;
    onVolumeChange?: import("react").ReactEventHandler<HTMLSelectElement> | undefined;
    onVolumeChangeCapture?: import("react").ReactEventHandler<HTMLSelectElement> | undefined;
    onWaiting?: import("react").ReactEventHandler<HTMLSelectElement> | undefined;
    onWaitingCapture?: import("react").ReactEventHandler<HTMLSelectElement> | undefined;
    onAuxClick?: import("react").MouseEventHandler<HTMLSelectElement> | undefined;
    onAuxClickCapture?: import("react").MouseEventHandler<HTMLSelectElement> | undefined;
    onClick?: import("react").MouseEventHandler<HTMLSelectElement> | undefined;
    onClickCapture?: import("react").MouseEventHandler<HTMLSelectElement> | undefined;
    onContextMenu?: import("react").MouseEventHandler<HTMLSelectElement> | undefined;
    onContextMenuCapture?: import("react").MouseEventHandler<HTMLSelectElement> | undefined;
    onDoubleClick?: import("react").MouseEventHandler<HTMLSelectElement> | undefined;
    onDoubleClickCapture?: import("react").MouseEventHandler<HTMLSelectElement> | undefined;
    onDrag?: import("react").DragEventHandler<HTMLSelectElement> | undefined;
    onDragCapture?: import("react").DragEventHandler<HTMLSelectElement> | undefined;
    onDragEnd?: import("react").DragEventHandler<HTMLSelectElement> | undefined;
    onDragEndCapture?: import("react").DragEventHandler<HTMLSelectElement> | undefined;
    onDragEnter?: import("react").DragEventHandler<HTMLSelectElement> | undefined;
    onDragEnterCapture?: import("react").DragEventHandler<HTMLSelectElement> | undefined;
    onDragExit?: import("react").DragEventHandler<HTMLSelectElement> | undefined;
    onDragExitCapture?: import("react").DragEventHandler<HTMLSelectElement> | undefined;
    onDragLeave?: import("react").DragEventHandler<HTMLSelectElement> | undefined;
    onDragLeaveCapture?: import("react").DragEventHandler<HTMLSelectElement> | undefined;
    onDragOver?: import("react").DragEventHandler<HTMLSelectElement> | undefined;
    onDragOverCapture?: import("react").DragEventHandler<HTMLSelectElement> | undefined;
    onDragStart?: import("react").DragEventHandler<HTMLSelectElement> | undefined;
    onDragStartCapture?: import("react").DragEventHandler<HTMLSelectElement> | undefined;
    onDrop?: import("react").DragEventHandler<HTMLSelectElement> | undefined;
    onDropCapture?: import("react").DragEventHandler<HTMLSelectElement> | undefined;
    onMouseDown?: import("react").MouseEventHandler<HTMLSelectElement> | undefined;
    onMouseDownCapture?: import("react").MouseEventHandler<HTMLSelectElement> | undefined;
    onMouseEnter?: import("react").MouseEventHandler<HTMLSelectElement> | undefined;
    onMouseLeave?: import("react").MouseEventHandler<HTMLSelectElement> | undefined;
    onMouseMove?: import("react").MouseEventHandler<HTMLSelectElement> | undefined;
    onMouseMoveCapture?: import("react").MouseEventHandler<HTMLSelectElement> | undefined;
    onMouseOut?: import("react").MouseEventHandler<HTMLSelectElement> | undefined;
    onMouseOutCapture?: import("react").MouseEventHandler<HTMLSelectElement> | undefined;
    onMouseOver?: import("react").MouseEventHandler<HTMLSelectElement> | undefined;
    onMouseOverCapture?: import("react").MouseEventHandler<HTMLSelectElement> | undefined;
    onMouseUp?: import("react").MouseEventHandler<HTMLSelectElement> | undefined;
    onMouseUpCapture?: import("react").MouseEventHandler<HTMLSelectElement> | undefined;
    onSelect?: import("react").ReactEventHandler<HTMLSelectElement> | undefined;
    onSelectCapture?: import("react").ReactEventHandler<HTMLSelectElement> | undefined;
    onTouchCancel?: import("react").TouchEventHandler<HTMLSelectElement> | undefined;
    onTouchCancelCapture?: import("react").TouchEventHandler<HTMLSelectElement> | undefined;
    onTouchEnd?: import("react").TouchEventHandler<HTMLSelectElement> | undefined;
    onTouchEndCapture?: import("react").TouchEventHandler<HTMLSelectElement> | undefined;
    onTouchMove?: import("react").TouchEventHandler<HTMLSelectElement> | undefined;
    onTouchMoveCapture?: import("react").TouchEventHandler<HTMLSelectElement> | undefined;
    onTouchStart?: import("react").TouchEventHandler<HTMLSelectElement> | undefined;
    onTouchStartCapture?: import("react").TouchEventHandler<HTMLSelectElement> | undefined;
    onPointerDown?: import("react").PointerEventHandler<HTMLSelectElement> | undefined;
    onPointerDownCapture?: import("react").PointerEventHandler<HTMLSelectElement> | undefined;
    onPointerMove?: import("react").PointerEventHandler<HTMLSelectElement> | undefined;
    onPointerMoveCapture?: import("react").PointerEventHandler<HTMLSelectElement> | undefined;
    onPointerUp?: import("react").PointerEventHandler<HTMLSelectElement> | undefined;
    onPointerUpCapture?: import("react").PointerEventHandler<HTMLSelectElement> | undefined;
    onPointerCancel?: import("react").PointerEventHandler<HTMLSelectElement> | undefined;
    onPointerCancelCapture?: import("react").PointerEventHandler<HTMLSelectElement> | undefined;
    onPointerEnter?: import("react").PointerEventHandler<HTMLSelectElement> | undefined;
    onPointerLeave?: import("react").PointerEventHandler<HTMLSelectElement> | undefined;
    onPointerOver?: import("react").PointerEventHandler<HTMLSelectElement> | undefined;
    onPointerOverCapture?: import("react").PointerEventHandler<HTMLSelectElement> | undefined;
    onPointerOut?: import("react").PointerEventHandler<HTMLSelectElement> | undefined;
    onPointerOutCapture?: import("react").PointerEventHandler<HTMLSelectElement> | undefined;
    onGotPointerCapture?: import("react").PointerEventHandler<HTMLSelectElement> | undefined;
    onGotPointerCaptureCapture?: import("react").PointerEventHandler<HTMLSelectElement> | undefined;
    onLostPointerCapture?: import("react").PointerEventHandler<HTMLSelectElement> | undefined;
    onLostPointerCaptureCapture?: import("react").PointerEventHandler<HTMLSelectElement> | undefined;
    onScroll?: import("react").UIEventHandler<HTMLSelectElement> | undefined;
    onScrollCapture?: import("react").UIEventHandler<HTMLSelectElement> | undefined;
    onScrollEnd?: import("react").UIEventHandler<HTMLSelectElement> | undefined;
    onScrollEndCapture?: import("react").UIEventHandler<HTMLSelectElement> | undefined;
    onWheel?: import("react").WheelEventHandler<HTMLSelectElement> | undefined;
    onWheelCapture?: import("react").WheelEventHandler<HTMLSelectElement> | undefined;
    onAnimationStart?: import("react").AnimationEventHandler<HTMLSelectElement> | undefined;
    onAnimationStartCapture?: import("react").AnimationEventHandler<HTMLSelectElement> | undefined;
    onAnimationEnd?: import("react").AnimationEventHandler<HTMLSelectElement> | undefined;
    onAnimationEndCapture?: import("react").AnimationEventHandler<HTMLSelectElement> | undefined;
    onAnimationIteration?: import("react").AnimationEventHandler<HTMLSelectElement> | undefined;
    onAnimationIterationCapture?: import("react").AnimationEventHandler<HTMLSelectElement> | undefined;
    onToggle?: import("react").ToggleEventHandler<HTMLSelectElement> | undefined;
    onBeforeToggle?: import("react").ToggleEventHandler<HTMLSelectElement> | undefined;
    onTransitionCancel?: import("react").TransitionEventHandler<HTMLSelectElement> | undefined;
    onTransitionCancelCapture?: import("react").TransitionEventHandler<HTMLSelectElement> | undefined;
    onTransitionEnd?: import("react").TransitionEventHandler<HTMLSelectElement> | undefined;
    onTransitionEndCapture?: import("react").TransitionEventHandler<HTMLSelectElement> | undefined;
    onTransitionRun?: import("react").TransitionEventHandler<HTMLSelectElement> | undefined;
    onTransitionRunCapture?: import("react").TransitionEventHandler<HTMLSelectElement> | undefined;
    onTransitionStart?: import("react").TransitionEventHandler<HTMLSelectElement> | undefined;
    onTransitionStartCapture?: import("react").TransitionEventHandler<HTMLSelectElement> | undefined;
    size?: number | undefined | undefined;
    hidden?: boolean | undefined | undefined;
    content?: string | undefined | undefined;
    multiple?: boolean | undefined | undefined;
    disabled?: boolean | undefined | undefined;
    prefix?: string | undefined | undefined;
    defaultChecked?: boolean | undefined | undefined;
    defaultValue?: string | number | readonly string[] | undefined;
    suppressContentEditableWarning?: boolean | undefined | undefined;
    accessKey?: string | undefined | undefined;
    autoCapitalize?: "off" | "none" | "on" | "sentences" | "words" | "characters" | undefined | (string & {}) | undefined;
    autoFocus?: boolean | undefined | undefined;
    contentEditable?: "inherit" | (boolean | "false" | "true") | "plaintext-only" | undefined;
    contextMenu?: string | undefined | undefined;
    dir?: string | undefined | undefined;
    draggable?: (boolean | "false" | "true") | undefined;
    enterKeyHint?: "enter" | "done" | "go" | "next" | "previous" | "search" | "send" | undefined | undefined;
    spellCheck?: (boolean | "false" | "true") | undefined;
    translate?: "yes" | "no" | undefined | undefined;
    radioGroup?: string | undefined | undefined;
    about?: string | undefined | undefined;
    datatype?: string | undefined | undefined;
    inlist?: any;
    property?: string | undefined | undefined;
    rel?: string | undefined | undefined;
    resource?: string | undefined | undefined;
    rev?: string | undefined | undefined;
    typeof?: string | undefined | undefined;
    vocab?: string | undefined | undefined;
    autoCorrect?: string | undefined | undefined;
    autoSave?: string | undefined | undefined;
    itemProp?: string | undefined | undefined;
    itemScope?: boolean | undefined | undefined;
    itemType?: string | undefined | undefined;
    itemID?: string | undefined | undefined;
    itemRef?: string | undefined | undefined;
    results?: number | undefined | undefined;
    security?: string | undefined | undefined;
    unselectable?: "on" | "off" | undefined | undefined;
    popover?: "" | "auto" | "manual" | "hint" | undefined | undefined;
    popoverTargetAction?: "toggle" | "show" | "hide" | undefined | undefined;
    popoverTarget?: string | undefined | undefined;
    inert?: boolean | undefined | undefined;
    inputMode?: "none" | "text" | "tel" | "url" | "email" | "numeric" | "decimal" | "search" | undefined | undefined;
    is?: string | undefined | undefined;
    exportparts?: string | undefined | undefined;
    autoComplete?: string | undefined | undefined;
    required?: boolean | undefined | undefined;
    id: string | undefined;
    className: string;
}, HTMLElement> | import("react").DetailedReactHTMLElement<{
    htmlFor: string | undefined;
    className: string;
}, HTMLElement>;
export interface ExtTabItem {
    id: string;
    label: string;
    badge?: string | number;
}
export interface ExtTabsProps {
    tabs: readonly ExtTabItem[];
    activeId: string;
    onChange: (id: string) => void;
    ariaLabel?: string;
    className?: string;
}
/** Accessible segmented tab strip for extension pages, drawers, and panels. */
export declare function ExtTabs({ tabs, activeId, onChange, ariaLabel, className, }: ExtTabsProps): import("react").DetailedReactHTMLElement<{
    role: "tablist";
    'aria-label': string;
    className: string;
}, HTMLElement>;
export interface ExtEmptyStateProps {
    icon?: LucideIcon;
    title: ReactNode;
    description?: ReactNode;
    action?: ReactNode;
    className?: string;
}
/** Centered empty state for extension lists, panels, and drawers. */
export declare function ExtEmptyState({ icon: Icon, title, description, action, className, }: ExtEmptyStateProps): import("react").DetailedReactHTMLElement<{
    className: string;
}, HTMLElement>;
export interface ExtStatTileProps {
    label: ReactNode;
    value: ReactNode;
    hint?: ReactNode;
    className?: string;
}
/** Compact metric tile for extension dashboards and summary cards. */
export declare function ExtStatTile({ label, value, hint, className }: ExtStatTileProps): import("react").DetailedReactHTMLElement<{
    className: string;
}, HTMLElement>;

// --- validationHelpers.d.ts ---
import type { ValidationResult } from './types.js';
export declare const ID_PATTERN: RegExp;
export declare const FLAG_KEY_PATTERN: RegExp;
export declare const PAGE_PATH_PATTERN: RegExp;
export declare function isPlainObject(value: unknown): value is Record<string, unknown>;
export declare function isNonEmptyString(value: unknown): value is string;
export declare function isValidId(id: unknown, pattern?: RegExp): id is string;
export declare function toValidationResult(errors: string[]): ValidationResult;
export declare function validateEntryList<T>(entries: readonly T[] | undefined, name: string, validate: (entry: T) => ValidationResult, errors: string[]): entries is readonly T[];

// --- validators.d.ts ---
import type { AdminModuleExtensionSpec, ExtensionHookSpec, ExtensionPageSpec, FeatureFlagExtensionSpec, LanguageAdapterSpec, LinearPadPluginPack, PanelExtensionSpec, ProblemAnimationExtensionSpec, ProblemVariantSpec, SettingsTabExtensionSpec, ValidationResult } from './types.js';
export declare function validateProblemAnimation(spec: ProblemAnimationExtensionSpec): ValidationResult;
export declare function validateProblemVariant(spec: ProblemVariantSpec): ValidationResult;
export declare function validatePanelExtension(spec: PanelExtensionSpec): ValidationResult;
export declare function validateFeatureFlagExtension(spec: FeatureFlagExtensionSpec): ValidationResult;
export declare function validateSettingsTabExtension(spec: SettingsTabExtensionSpec): ValidationResult;
export declare function validateAdminModuleExtension(spec: AdminModuleExtensionSpec): ValidationResult;
export declare function validateLanguageAdapter(spec: LanguageAdapterSpec): ValidationResult;
export declare function validateExtensionPage(spec: ExtensionPageSpec): ValidationResult;
export declare function validateExtensionHook(spec: ExtensionHookSpec): ValidationResult;
export declare function validatePluginPack(pack: LinearPadPluginPack): ValidationResult;
