// Fixtures for the invariant suites (smoke, ssr). Add one per component export when it lands.
//
// - `covers` lists every root export the fixture exercises (one Tabs fixture covers Tabs,
//   TabsList, TabsTrigger and TabsContent). smoke.test.tsx fails if a component export
//   (plan P14) is covered by no fixture.
// - `element(ref)` returns the element to render; attach `ref` to the component under test.
// - `ref: false` opts out of the `ref.current instanceof Element` assertion (for example
//   components that render null or portal their content).
import type * as React from "react";
import { useRef } from "react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  AchievementBadge,
  ActionSheet,
  ActivityFeed,
  AddToCalendar,
  AddressInput,
  AgentPlan,
  Alert,
  AllocationBar,
  AmountPicker,
  AnnouncementBar,
  ApiKeyManager,
  ApprovalChain,
  AssigneePicker,
  AttachmentList,
  AvailabilityEditor,
  Avatar,
  AvatarGroup,
  AvatarUpload,
  BackToTop,
  Badge,
  BadgeGroup,
  BentoCard,
  BentoGrid,
  BoardingPass,
  BottomNav,
  BottomSheet,
  Breadcrumb,
  BreadcrumbItem,
  BulkActionBar,
  BulkEditForm,
  Button,
  ByteSizeInput,
  Calendar,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  CardNav,
  CardStack,
  Carousel,
  CarouselContent,
  CarouselDots,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  CartStepper,
  Cascader,
  CharCounter,
  ChatMessage,
  ChatScroller,
  Checkbox,
  Checkpoint,
  Chip,
  PriceTag,
  PricingEstimator,
  PrizeWheel,
  ProfileCard,
  CircularProgress,
  ChoiceCards,
  ClarifyingQuestions,
  ClayButton,
  CodeBlockTabs,
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
  CollapsingHeader,
  ColorPicker,
  ColumnManager,
  Combobox,
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandMenu,
  CommandPage,
  CommandSeparator,
  CommandOutput,
  CommentsThread,
  ConflictResolver,
  ConnectionStatus,
  ConsentBanner,
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
  ContextMeter,
  ConversationList,
  CopyButton,
  CountBadge,
  Countdown,
  CouponTicket,
  CronEditor,
  CsvMapper,
  CurrencyInput,
  DatePicker,
  DateStepper,
  DateTile,
  DeliveryEstimate,
  DensityToggle,
  DescriptionList,
  DeviceFrame,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DiffViewer,
  Dock,
  DockItem,
  DockSeparator,
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
  DurationInput,
  DynamicIsland,
  DynamicIslandView,
  EditLock,
  EditorTabs,
  ElasticSlider,
  EmojiPicker,
  EmptyState,
  EqualizerBars,
  ErrorSummary,
  EventCalendar,
  ExpandableSearch,
  ExportDialog,
  ExtendedFab,
  FeatureFlags,
  FeedbackWidget,
  FileDropzone,
  FileTypeIcon,
  FilterBar,
  FloatingLabelInput,
  FormField,
  FormProgress,
  GlowInput,
  GradientAvatar,
  HeroVideoDialog,
  HistogramRange,
  HoldToConfirm,
  HotkeyRecorder,
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
  IconButton,
  ImageCompare,
  ImageCropper,
  IndexScrubber,
  InfiniteList,
  InlineCitation,
  InlineConfirm,
  InlineEdit,
  Input,
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
  InputGroupTextarea,
  IntegrationCard,
  InterestPicker,
  IntroCarousel,
  InviteMembers,
  InvoiceList,
  IpAllowlist,
  JsonViewer,
  KanbanBoard,
  Kbd,
  KeyValueEditor,
  KeycapButton,
  LabelPicker,
  Lightbox,
  LightboxTrigger,
  LikertScale,
  LineItemsEditor,
  LinkPreview,
  LocalePicker,
  LogViewer,
  MarkdownEditor,
  MasonryGrid,
  MatchHighlight,
  MeetingCard,
  MentionInput,
  MenuToggle,
  Menubar,
  MessageList,
  ModelSelector,
  MonthPicker,
  MoodSlider,
  MorphingDialog,
  MorphingDialogClose,
  MorphingDialogContent,
  MorphingDialogDescription,
  MorphingDialogImage,
  MorphingDialogSubtitle,
  MorphingDialogTitle,
  MorphingDialogTrigger,
  MultiSelect,
  NaturalDateInput,
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  NavigationRail,
  NotificationCenter,
  NotificationList,
  NpsSurvey,
  NumberInput,
  OnboardingChecklist,
  OptimisticList,
  OrderSummary,
  OrderTracker,
  OtpInput,
  OverflowToolbar,
  PageDots,
  PageHeader,
  Pagination,
  PanZoom,
  PasswordGenerator,
  PasswordInput,
  PathInput,
  PaymentCardInput,
  PaymentMethodPicker,
  PermissionMatrix,
  PhoneInput,
  PillNav,
  PinPad,
  Poll,
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverTrigger,
  Progress,
  ProgressCircle,
  ProgressiveImage,
  PromptInput,
  PromptQueue,
  PromptSuggestions,
  PullToRefresh,
  PullToRefreshTrigger,
  QueryBuilder,
  RadioGroup,
  RadioGroupItem,
  Rating,
  ReactionButton,
  ReadAlong,
  ReadMore,
  Reasoning,
  RecentSearches,
  RecoveryCodes,
  RefreshIndicator,
  RelativeTime,
  RenameDialog,
  ResendCode,
  ResizablePanels,
  RetroWindow,
  RetryNotice,
  ReturnRequest,
  ReviewSummary,
  RippleButton,
  RotaryKnob,
  SaveStatus,
  SavedViews,
  ScopeSwitcher,
  ScrollArea,
  ScrollFade,
  ScrubInput,
  SeatPicker,
  SecretField,
  SegmentedControl,
  SegmentedControlItem,
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectionToolbar,
  Separator,
  SessionTimeout,
  SettingsList,
  ShareAccess,
  ShareButton,
  ShimmerButton,
  ShortcutSheet,
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarInset,
  SidebarItem,
  SidebarProvider,
  SidebarTrigger,
  SignaturePad,
  Skeleton,
  SketchLoader,
  SlideToConfirm,
  RangeSlider,
  Slider,
  SlotPicker,
  SlugInput,
  SnoozePicker,
  SocialPost,
  SocialProof,
  SocialSignIn,
  SortBuilder,
  SortableHandle,
  SortableItem,
  SortableList,
  Sources,
  SpeedDial,
  Spinner,
  SplitButton,
  SpotlightTour,
  StackTrace,
  StaggeredMenu,
  StatusButton,
  StatusPicker,
  StepUpAuth,
  Stepper,
  StickyCta,
  StickyNotes,
  StockIndicator,
  StoreHours,
  StoryViewer,
  StreakCounter,
  SubagentList,
  SwatchFan,
  SwipeActions,
  Switch,
  Table,
  TableOfContents,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  TagInput,
  TaskTray,
  TeamClocks,
  TermsAcceptance,
  TestResults,
  Textarea,
  ThemeSwitcher,
  ThemeToggle,
  TimeInput,
  TimeRangePicker,
  TimeTracker,
  Timeline,
  TimezonePicker,
  Toaster,
  Toggle,
  ToggleGroup,
  ToggleGroupItem,
  ToggleTile,
  Toggletip,
  ToolApproval,
  ToolCallCard,
  Tooltip,
  TraceViewer,
  TransferList,
  TreeSelect,
  TreeView,
  TruncateMiddle,
  TypeToConfirm,
  TypingIndicator,
  UndoToaster,
  UnitInput,
  UnsavedChangesBar,
  UpgradeCard,
  UploadQueue,
  UsageMeter,
  VanishInput,
  VariantPicker,
  VersionHistory,
  VideoChapters,
  Watermark,
  WaveformPlayer,
  WeekScheduler,
  WeekdayPicker,
  WhatsNew,
  WhatsNewList,
  WheelPicker,
  CircularText,
  DotMatrixText,
  EchoText,
  ExtrudeText,
  FallingText,
  FancyUnderline,
  FillText,
  FlipCounter,
  FuzzyText,
  GlitchText,
  GradientText,
  HandAnnotation,
  Highlighter,
  InkWriteText,
  JellyText,
  LetterSwap,
  MorphingText,
  NeonText,
  NumberTicker,
  OutlineText,
  RansomText,
  RollingNumber,
  ScrambleText,
  ScrollTextReveal,
  ScrollVelocityText,
  SlicedText,
  SparklesText,
  SplitText,
  SpoilerText,
  StretchText,
  StrikeSwap,
  Terminal,
  TerminalLine,
  TextMask,
  TextPath,
  TextReveal,
  TextShimmer,
  TrueFocus,
  TypeSpecimen,
  TypingText,
  VariableProximity,
  WavyText,
  WordRotate,
  AmbientGlow,
  AnimatedBeam,
  AnimatedList,
  ApprovalStamp,
  AsciiImage,
  BookCover,
  BorderBeam,
  CardSpread,
  ChromaGrid,
  ClickSpark,
  CommentPins,
  Confetti,
  CoverFlow,
  Crosshair,
  CrtScreen,
  CubeCarousel,
  CursorLabel,
  CursorTrail,
  CurtainReveal,
  DirectionAwareCard,
  DotGlobe,
  ElasticDivider,
  ElectricBorder,
  EnvelopeReveal,
  ExpandingCards,
  ExplodedLayers,
  FlipCard,
  Flipbook,
  FloatingReactions,
  FlowingMenu,
  FlyTarget,
  FlyToCart,
  FocusCards,
  FolderPreview,
  GlareHover,
  GlassIcons,
  GooeyButton,
  GradualBlur,
  HoloCard,
  HorizontalScroll,
  HoverRevealList,
  ImageHotspots,
  ImageTrail,
  InstantPhoto,
  LanyardBadge,
  Lens,
  LiquidGlass,
  LogoSwap,
  Magnetic,
  Marquee,
  OrbitingCircles,
  PageTransition,
  PaperFold,
  Parallax,
  ParallaxLayer,
  PathDraw,
  PerspectiveWall,
  PhotoPile,
  PixelReveal,
  PixelTrail,
  PresenceCursors,
  ProximityGlow,
  ReadingRail,
  ReceiptPrinter,
  Reveal,
  RingCarousel,
  ScratchReveal,
  ScrollProgress,
  ScrollStack,
  ScrollStackItem,
  SelectionFrame,
  ShineBorder,
  ShuffleGrid,
  SmoothCursor,
  SpotlightCard,
  Stagger,
  StaggerItem,
  StickerPeel,
  StickyReveal,
  SuccessCheck,
  TargetCursor,
  TestimonialStack,
  TiltCard,
  TiltMarquee,
  VinylPlayer,
  VoiceOrb,
  ZoomParallax,
  AuroraBackground,
  Beams,
  Bokeh,
  CandyStripes,
  CloudDrift,
  DitherBackground,
  DotField,
  DotPattern,
  FlickeringGrid,
  FlowField,
  FlutedGlass,
  GinghamPattern,
  GradientBlinds,
  GradientMesh,
  GridPattern,
  Halftone,
  HexGrid,
  IsometricGrid,
  LavaLamp,
  LetterGlitch,
  LightRays,
  MagnetLines,
  MatrixRain,
  MemphisPattern,
  Meteors,
  NoiseOverlay,
  Particles,
  PlasmaBackground,
  RetroGrid,
  RetroSunburst,
  Ripple,
  ShapeDivider,
  SilkThreads,
  Starfield,
  TerrazzoPattern,
  Topography,
  Waves,
  useClickOutside,
  useControllableState,
  useCopyToClipboard,
  useElementSize,
  useFlyToCart,
  useFocusTrap,
  useMediaQuery,
  useMousePosition,
  usePointerProximity,
  usePrefersReducedMotion,
  useScrollDirection,
  useScrollVelocity,
  useViewTransition,
  useToast,
  useUndo,
  ActivityRings,
  AreaChart,
  BarChart,
  BarList,
  BarRace,
  BeeswarmChart,
  BoxPlot,
  BulletChart,
  BumpChart,
  ButterflyChart,
  CalendarHeatmap,
  CandlestickChart,
  Chart,
  ChartExport,
  ChartInsights,
  ChartSonify,
  ChartSummary,
  InsightList,
  ChartZoom,
  ComboChart,
  DiffChart,
  DumbbellChart,
  FunnelChart,
  GanttChart,
  GaugeChart,
  HeatmapChart,
  HistogramChart,
  LineChart,
  LiquidGauge,
  LiveChart,
  LollipopChart,
  MarimekkoChart,
  MorphChart,
  NetworkGraph,
  ParallelCoordinates,
  PictogramChart,
  PieChart,
  QuadrantChart,
  RadarChart,
  RadialBarChart,
  RadialClock,
  RidgelineChart,
  RoseChart,
  SankeyChart,
  ScatterChart,
  ScrollyChart,
  SlopeChart,
  SmallMultiples,
  Sparkline,
  SpiralChart,
  StatCard,
  StatusTracker,
  StreamChart,
  SunburstChart,
  TreemapChart,
  WaffleChart,
  WaterfallChart,
  WhatIfChart,
  WordCloud,
  YouDrawIt,
  LineSeries,
  ResizablePanel,
  ResizableHandle,
  StepperItem,
  TableHeader,
  TableBody,
  TableFooter,
  TableRow,
  TableHead,
  TableCell,
  TableCaption,
  TimelineItem,
} from "../src/index";

const TREE_ROWS = [
  { l: "A", v: 0, children: [{ l: "A1", v: 3 }, { l: "A2", v: 2 }] },
  { l: "B", v: 4 },
];
const CHART_ROWS = [{ m: "Jan", a: 3, b: 2 }, { m: "Feb", a: 5, b: 3 }, { m: "Mar", a: 4, b: 4 }, { m: "Apr", a: 8, b: 5 }];

export interface Fixture {
  name: string;
  covers: string[];
  element: (ref: React.RefObject<Element | null>) => React.ReactElement;
  ref?: boolean;
}

const asRef = <T,>(ref: React.RefObject<Element | null>) => ref as unknown as React.Ref<T>;
function BeamFixture({ beamRef }: { beamRef: React.Ref<SVGSVGElement> }) {
  const container = useRef<HTMLDivElement>(null);
  const from = useRef<HTMLSpanElement>(null);
  const to = useRef<HTMLSpanElement>(null);
  return (
    <div ref={container} className="relative">
      <span ref={from}>A</span>
      <span ref={to}>B</span>
      <AnimatedBeam ref={beamRef} containerRef={container} fromRef={from} toRef={to} />
    </div>
  );
}

export const fixtures: Fixture[] = [
  {
    name: "Accordion",
    covers: ["Accordion", "AccordionItem", "AccordionTrigger", "AccordionContent"],
    element: (ref) => (
      <Accordion ref={asRef<HTMLDivElement>(ref)} defaultValue="a">
        <AccordionItem value="a">
          <AccordionTrigger>First</AccordionTrigger>
          <AccordionContent>One</AccordionContent>
        </AccordionItem>
        <AccordionItem value="b" disabled>
          <AccordionTrigger icon={null}>Second</AccordionTrigger>
          <AccordionContent forceMount>Two</AccordionContent>
        </AccordionItem>
      </Accordion>
    ),
  },
  {
    name: "Accordion multiple",
    covers: ["Accordion", "AccordionItem", "AccordionTrigger", "AccordionContent"],
    element: (ref) => (
      <Accordion ref={asRef<HTMLDivElement>(ref)} type="multiple" defaultValue={["a"]} variant="separated" headingLevel={4}>
        <AccordionItem value="a">
          <AccordionTrigger>First</AccordionTrigger>
          <AccordionContent>One</AccordionContent>
        </AccordionItem>
      </Accordion>
    ),
  },
  {
    name: "AchievementBadge",
    covers: ["AchievementBadge"],
    element: (ref) => <AchievementBadge ref={asRef<HTMLDivElement>(ref)} title="Sample" value={1} goal={3} />,
  },
  {
    name: "ActionSheet",
    covers: ["ActionSheet"],
    ref: false,
    element: (ref) => <ActionSheet ref={asRef<HTMLDivElement>(ref)} title="Photo" actions={[{ id: "a", label: "Share" }]} />,
  },
  {
    name: "ActivityFeed",
    covers: ["ActivityFeed"],
    element: (ref) => (
      <ActivityFeed
        ref={asRef<HTMLElement>(ref)}
        now={0}
        timeZone="UTC"
        events={[{ id: "a", actor: { id: "u", name: "Ana" }, action: "changed status", changes: [{ field: "Status", from: "Todo", to: "Done" }], at: 0 }]}
      />
    ),
  },
  {
    name: "AddToCalendar",
    covers: ["AddToCalendar"],
    element: (ref) => <AddToCalendar ref={asRef<HTMLDivElement>(ref)} event={{ title: "Launch", start: "2026-12-09T15:00:00Z" }} />,
  },
  {
    name: "AddressInput",
    covers: ["AddressInput"],
    element: (ref) => <AddressInput ref={asRef<HTMLFieldSetElement>(ref)} defaultValue={{ country: "US", city: "Austin" }} />,
  },
  {
    name: "AgentPlan",
    covers: ["AgentPlan"],
    element: (ref) => <AgentPlan ref={asRef<HTMLElement>(ref)} steps={[{ id: "a", title: "Step", status: "running", detail: "Working" }]} now={0} />,
  },
  {
    name: "Dialog",
    covers: [
      "Dialog",
      "DialogTrigger",
      "DialogContent",
      "DialogHeader",
      "DialogTitle",
      "DialogDescription",
      "DialogFooter",
      "DialogClose",
    ],
    element: (ref) => (
      <Dialog>
        <DialogTrigger ref={asRef<HTMLButtonElement>(ref)}>Open</DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Title</DialogTitle>
            <DialogDescription>Description</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose>Cancel</DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    ),
  },
  {
    name: "Dialog open",
    covers: ["Dialog", "DialogContent", "DialogTitle"],
    element: (ref) => (
      <Dialog defaultOpen>
        <DialogContent ref={asRef<HTMLDivElement>(ref)} size="sm">
          <DialogTitle>Title</DialogTitle>
        </DialogContent>
      </Dialog>
    ),
  },
  {
    name: "DiffViewer",
    covers: ["DiffViewer"],
    element: (ref) => <DiffViewer ref={asRef<HTMLDivElement>(ref)} oldValue={"a\nb"} newValue={"a\nc"} />,
  },
  {
    name: "Dock",
    covers: ["Dock", "DockItem", "DockSeparator"],
    element: (ref) => (
      <Dock ref={asRef<HTMLDivElement>(ref)}>
        <DockItem label="Home" active>
          H
        </DockItem>
        <DockSeparator />
        <DockItem label="Mail">M</DockItem>
      </Dock>
    ),
  },
  {
    name: "Drawer",
    covers: [
      "Drawer",
      "DrawerTrigger",
      "DrawerContent",
      "DrawerHeader",
      "DrawerTitle",
      "DrawerDescription",
      "DrawerFooter",
      "DrawerClose",
    ],
    element: (ref) => (
      <Drawer>
        <DrawerTrigger ref={asRef<HTMLButtonElement>(ref)}>Open</DrawerTrigger>
        <DrawerContent side="bottom">
          <DrawerHeader>
            <DrawerTitle>Title</DrawerTitle>
            <DrawerDescription>Description</DrawerDescription>
          </DrawerHeader>
          <DrawerFooter>
            <DrawerClose>Close</DrawerClose>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    ),
  },
  {
    name: "DropdownMenu",
    covers: [
      "DropdownMenu",
      "DropdownMenuTrigger",
      "DropdownMenuContent",
      "DropdownMenuLabel",
      "DropdownMenuGroup",
      "DropdownMenuItem",
      "DropdownMenuCheckboxItem",
      "DropdownMenuSeparator",
      "DropdownMenuSub",
      "DropdownMenuSubTrigger",
      "DropdownMenuSubContent",
      "DropdownMenuRadioGroup",
      "DropdownMenuRadioItem",
    ],
    element: (ref) => (
      <DropdownMenu>
        <DropdownMenuTrigger ref={asRef<HTMLButtonElement>(ref)}>Menu</DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuLabel>Account</DropdownMenuLabel>
          <DropdownMenuGroup>
            <DropdownMenuItem>Profile</DropdownMenuItem>
            <DropdownMenuCheckboxItem defaultChecked>Notifications</DropdownMenuCheckboxItem>
          </DropdownMenuGroup>
          <DropdownMenuSub>
            <DropdownMenuSubTrigger>Share</DropdownMenuSubTrigger>
            <DropdownMenuSubContent>
              <DropdownMenuItem>Copy link</DropdownMenuItem>
            </DropdownMenuSubContent>
          </DropdownMenuSub>
          <DropdownMenuRadioGroup defaultValue="name">
            <DropdownMenuRadioItem value="name">Name</DropdownMenuRadioItem>
            <DropdownMenuRadioItem value="date">Date</DropdownMenuRadioItem>
          </DropdownMenuRadioGroup>
          <DropdownMenuSeparator />
          <DropdownMenuItem tone="danger">Sign out</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    ),
  },
  {
    name: "DurationInput",
    covers: ["DurationInput"],
    element: (ref) => <DurationInput ref={asRef<HTMLDivElement>(ref)} defaultValue={900} />,
  },
  {
    name: "DynamicIsland",
    covers: ["DynamicIsland", "DynamicIslandView"],
    element: (ref) => (
      <DynamicIsland ref={asRef<HTMLDivElement>(ref)} state="idle">
        <DynamicIslandView name="idle" label="Idle">
          Sample
        </DynamicIslandView>
        <DynamicIslandView name="music" label="Playing" expanded={<p>Details</p>}>
          Music
        </DynamicIslandView>
      </DynamicIsland>
    ),
  },
  {
    name: "EditLock",
    covers: ["EditLock"],
    element: (ref) => <EditLock ref={asRef<HTMLDivElement>(ref)} holder={{ name: "Maya Chen", since: 0 }} />,
  },
  {
    name: "EditorTabs",
    covers: ["EditorTabs"],
    element: (ref) => <EditorTabs ref={asRef<HTMLDivElement>(ref)} tabs={[{ id: "a", title: "index.ts" }]}>Panel</EditorTabs>,
  },
  {
    name: "ElasticSlider",
    covers: ["ElasticSlider"],
    element: (ref) => <ElasticSlider ref={asRef<HTMLDivElement>(ref)} label="Volume" defaultValue={40} />,
  },
  {
    name: "EmojiPicker",
    covers: ["EmojiPicker"],
    element: (ref) => <EmojiPicker ref={asRef<HTMLDivElement>(ref)} />,
  },
  {
    name: "EmptyState",
    covers: ["EmptyState"],
    element: (ref) => <EmptyState ref={asRef<HTMLDivElement>(ref)} title="Sample" />,
  },
  {
    name: "EqualizerBars",
    covers: ["EqualizerBars"],
    element: (ref) => <EqualizerBars ref={asRef<HTMLElement>(ref)} />,
  },
  {
    name: "ErrorSummary",
    covers: ["ErrorSummary"],
    element: (ref) => <ErrorSummary ref={asRef<HTMLDivElement>(ref)} errors={[{ id: "f-email", message: "Enter an email" }]} />,
  },
  {
    name: "EventCalendar",
    covers: ["EventCalendar"],
    element: (ref) => <EventCalendar ref={asRef<HTMLDivElement>(ref)} events={[{ id: "a", title: "Sample", date: "2026-03-10" }]} defaultMonth="2026-03" today="2026-03-12" />,
  },
  {
    name: "ExpandableSearch",
    covers: ["ExpandableSearch"],
    element: (ref) => <ExpandableSearch ref={asRef<HTMLDivElement>(ref)} suggestions={["Sample"]} />,
  },
  {
    name: "ExportDialog",
    covers: ["ExportDialog"],
    ref: false,
    element: (ref) => (
      <ExportDialog ref={asRef<HTMLDivElement>(ref)} columns={[{ id: "name", label: "Name" }]} onExport={() => {}} />
    ),
  },
  {
    name: "ExtendedFab",
    covers: ["ExtendedFab"],
    element: (ref) => <ExtendedFab ref={asRef<HTMLButtonElement>(ref)} icon={<span />} label="Compose" placement="inline" />,
  },
  {
    name: "FeatureFlags",
    covers: ["FeatureFlags"],
    element: (ref) => <FeatureFlags ref={asRef<HTMLDivElement>(ref)} environments={[{ id: "dev", label: "Dev" }]} defaultFlags={[{ key: "a", name: "Alpha", enabled: { dev: true }, rollout: 50 }]} />,
  },
  {
    name: "FeedbackWidget",
    covers: ["FeedbackWidget"],
    element: (ref) => <FeedbackWidget ref={asRef<HTMLDivElement>(ref)} />,
  },
  {
    name: "FileDropzone",
    covers: ["FileDropzone"],
    element: (ref) => <FileDropzone ref={asRef<HTMLDivElement>(ref)} accept="image/*" files={[{ id: "a", name: "a.png", size: 1024, status: "done" }]} />,
  },
  {
    name: "FileTypeIcon",
    covers: ["FileTypeIcon"],
    element: (ref) => <FileTypeIcon ref={asRef<SVGSVGElement>(ref)} type="report.pdf" />,
  },
  {
    name: "FilterBar",
    covers: ["FilterBar"],
    element: (ref) => (
      <FilterBar
        ref={asRef<HTMLDivElement>(ref)}
        fields={[{ id: "status", label: "Status", options: [{ value: "todo", label: "Todo" }] }]}
        defaultValue={{ query: "", filters: [{ field: "status", operator: "is", values: ["todo"] }] }}
      />
    ),
  },
  {
    name: "FloatingLabelInput",
    covers: ["FloatingLabelInput"],
    element: (ref) => <FloatingLabelInput ref={asRef<HTMLInputElement>(ref)} label="Email" />,
  },
  {
    name: "FormField",
    covers: ["FormField"],
    element: (ref) => (
      <FormField ref={asRef<HTMLDivElement>(ref)} label="Email" hint="We never share it" maxLength={40}>
        {(control) => <Input {...control} />}
      </FormField>
    ),
  },
  {
    name: "FormProgress",
    covers: ["FormProgress"],
    element: (ref) => <FormProgress ref={asRef<HTMLDivElement>(ref)} fields={[{ id: "f-name", label: "Name", complete: true }, { id: "f-email", label: "Email", complete: false }]} />,
  },
  {
    name: "GlowInput",
    covers: ["GlowInput"],
    element: (ref) => <GlowInput ref={asRef<HTMLInputElement>(ref)} aria-label="Sample" />,
  },
  {
    name: "GradientAvatar",
    covers: ["GradientAvatar"],
    element: (ref) => <GradientAvatar ref={asRef<HTMLSpanElement>(ref)} name="Ada Lovelace" />,
  },
  {
    name: "HeroVideoDialog",
    covers: ["HeroVideoDialog"],
    element: (ref) => <HeroVideoDialog ref={asRef<HTMLDivElement>(ref)} src="/intro.mp4" title="Sample" />,
  },
  {
    name: "HistogramRange",
    covers: ["HistogramRange"],
    element: (ref) => <HistogramRange ref={asRef<HTMLDivElement>(ref)} label="Price" data={[12, 18, 18, 25, 31, 40, 44, 52]} />,
  },
  {
    name: "HoldToConfirm",
    covers: ["HoldToConfirm"],
    element: (ref) => (
      <HoldToConfirm ref={asRef<HTMLButtonElement>(ref)} onConfirm={() => {}}>
        Sample
      </HoldToConfirm>
    ),
  },
  {
    name: "HotkeyRecorder",
    covers: ["HotkeyRecorder"],
    element: (ref) => <HotkeyRecorder ref={asRef<HTMLDivElement>(ref)} label="Open search" defaultValue="mod+k" platform="other" />,
  },
  {
    name: "HoverCard",
    covers: ["HoverCard", "HoverCardTrigger", "HoverCardContent"],
    element: (ref) => (
      <HoverCard>
        <HoverCardTrigger ref={asRef<HTMLAnchorElement>(ref)} href="#profile">
          @pulls
        </HoverCardTrigger>
        <HoverCardContent>Profile preview</HoverCardContent>
      </HoverCard>
    ),
  },
  {
    name: "Popover",
    covers: ["Popover", "PopoverTrigger", "PopoverContent", "PopoverClose"],
    element: (ref) => (
      <Popover>
        <PopoverTrigger ref={asRef<HTMLButtonElement>(ref)}>Open</PopoverTrigger>
        <PopoverContent aria-label="Details">
          <PopoverClose>Close</PopoverClose>
        </PopoverContent>
      </Popover>
    ),
  },
  {
    name: "PriceTag",
    covers: ["PriceTag"],
    element: (ref) => <PriceTag ref={asRef<HTMLSpanElement>(ref)} amount={16} compareAt={20} period="month" />,
  },
  {
    name: "PricingEstimator",
    covers: ["PricingEstimator"],
    element: (ref) => <PricingEstimator ref={asRef<HTMLDivElement>(ref)} tiers={[{ upTo: 100, unitPrice: 0 }, { upTo: null, unitPrice: 1 }]} />,
  },
  {
    name: "PrizeWheel",
    covers: ["PrizeWheel"],
    element: (ref) => <PrizeWheel ref={asRef<HTMLDivElement>(ref)} segments={[{ label: "A" }, { label: "B" }]} />,
  },
  {
    name: "ProfileCard",
    covers: ["ProfileCard"],
    element: (ref) => <ProfileCard ref={asRef<HTMLElement>(ref)} name="Ana Souza" subtitle="Designer" />,
  },
  {
    name: "Tabs",
    covers: ["Tabs", "TabsList", "TabsTrigger", "TabsContent"],
    element: (ref) => (
      <Tabs ref={asRef<HTMLDivElement>(ref)}>
        <TabsList aria-label="Sections">
          <TabsTrigger value="one">One</TabsTrigger>
          <TabsTrigger value="two">Two</TabsTrigger>
        </TabsList>
        <TabsContent value="one">First</TabsContent>
        <TabsContent value="two">Second</TabsContent>
      </Tabs>
    ),
  },
  {
    name: "Tabs with defaultValue",
    covers: ["Tabs", "TabsList", "TabsTrigger", "TabsContent"],
    element: (ref) => (
      <Tabs ref={asRef<HTMLDivElement>(ref)} defaultValue="two">
        <TabsList aria-label="Sections" variant="underline" fullWidth>
          <TabsTrigger value="one">One</TabsTrigger>
          <TabsTrigger value="two" icon={<span />}>
            Two
          </TabsTrigger>
        </TabsList>
        <TabsContent value="one" forceMount>
          First
        </TabsContent>
        <TabsContent value="two">Second</TabsContent>
      </Tabs>
    ),
  },
  {
    name: "TagInput",
    covers: ["TagInput"],
    element: (ref) => <TagInput ref={asRef<HTMLDivElement>(ref)} listLabel="Tags" inputProps={{ "aria-label": "Add tag" }} defaultValue={["react"]} />,
  },
  {
    name: "TaskTray",
    covers: ["TaskTray"],
    element: (ref) => <TaskTray ref={asRef<HTMLDivElement>(ref)} position="inline" tasks={[{ id: "1", title: "report.pdf", status: "running", progress: 40 }]} />,
  },
  {
    name: "TeamClocks",
    covers: ["TeamClocks"],
    element: (ref) => <TeamClocks ref={asRef<HTMLDivElement>(ref)} people={[{ name: "Ana Ruiz", timeZone: "Europe/Madrid" }, { name: "Ken Ito", timeZone: "Asia/Tokyo" }]} />,
  },
  {
    name: "TermsAcceptance",
    covers: ["TermsAcceptance"],
    element: (ref) => <TermsAcceptance ref={asRef<HTMLDivElement>(ref)} sections={[{ id: "a", title: "Use", content: "Be kind." }]} />,
  },
  {
    name: "TestResults",
    covers: ["TestResults"],
    element: (ref) => (
      <TestResults
        ref={asRef<HTMLElement>(ref)}
        suites={[{ name: "Cart", tests: [{ name: "adds", status: "passed", duration: 12 }, { name: "totals", status: "failed", error: "Wrong total" }] }]}
      />
    ),
  },
  {
    name: "ThemeToggle",
    covers: ["ThemeToggle"],
    element: (ref) => (
      <ThemeToggle ref={asRef<HTMLButtonElement>(ref)} storageKey={null} applyToDocument={false} transition="none" />
    ),
  },
  {
    name: "TimeInput",
    covers: ["TimeInput"],
    element: (ref) => <TimeInput ref={asRef<HTMLDivElement>(ref)} defaultValue="09:30" />,
  },
  {
    name: "TimeRangePicker",
    covers: ["TimeRangePicker"],
    element: (ref) => <TimeRangePicker ref={asRef<HTMLDivElement>(ref)} />,
  },
  {
    name: "TimeTracker",
    covers: ["TimeTracker"],
    element: (ref) => <TimeTracker ref={asRef<HTMLDivElement>(ref)} projects={["Design", "Build"]} defaultTask="Review" />,
  },
  {
    name: "Timeline",
    covers: ["Timeline", "TimelineItem"],
    element: (ref) => (
      <Timeline ref={asRef<HTMLOListElement>(ref)} animate="none">
        <TimelineItem time="Today" dateTime="2026-01-01" title="Shipped" />
      </Timeline>
    ),
  },
  {
    name: "TimezonePicker",
    covers: ["TimezonePicker"],
    element: (ref) => <TimezonePicker ref={asRef<HTMLInputElement>(ref)} aria-label="Time zone" now={0} />,
  },
  {
    name: "Toaster",
    covers: ["Toaster"],
    element: (ref) => <Toaster ref={asRef<HTMLElement>(ref)} position="top-center" />,
  },
  {
    name: "ToggleGroup",
    covers: ["ToggleGroup", "ToggleGroupItem"],
    element: (ref) => (
      <ToggleGroup ref={asRef<HTMLDivElement>(ref)} aria-label="Align" defaultValue="left">
        <ToggleGroupItem value="left">Left</ToggleGroupItem>
        <ToggleGroupItem value="right">Right</ToggleGroupItem>
      </ToggleGroup>
    ),
  },
  {
    name: "Toggle",
    covers: ["Toggle"],
    element: (ref) => (
      <Toggle ref={asRef<HTMLButtonElement>(ref)} aria-label="Bold">
        B
      </Toggle>
    ),
  },
  {
    name: "ToggleTile",
    covers: ["ToggleTile"],
    element: (ref) => <ToggleTile ref={asRef<HTMLDivElement>(ref)} label="Wi-Fi" />,
  },
  {
    name: "Toggletip",
    covers: ["Toggletip"],
    element: (ref) => <Toggletip ref={asRef<HTMLButtonElement>(ref)} content="Billed on the 1st of each month." />,
  },
  {
    name: "ToolApproval",
    covers: ["ToolApproval"],
    element: (ref) => <ToolApproval ref={asRef<HTMLDivElement>(ref)} tool="send_email" args={{ to: "a@b.co" }} />,
  },
  {
    name: "ToolCallCard",
    covers: ["ToolCallCard"],
    element: (ref) => <ToolCallCard ref={asRef<HTMLElement>(ref)} name="search" status="success" input={{ q: "a" }} output="ok" />,
  },
  {
    name: "Tooltip",
    covers: ["Tooltip"],
    element: (ref) => (
      <Tooltip ref={asRef<HTMLDivElement>(ref)} content="Hint" defaultOpen arrow>
        <button type="button">Trigger</button>
      </Tooltip>
    ),
  },
  {
    name: "TraceViewer",
    covers: ["TraceViewer"],
    element: (ref) => <TraceViewer ref={asRef<HTMLDivElement>(ref)} spans={[{ id: "a", name: "Sample", start: 0, end: 10 }]} />,
  },
  {
    name: "TransferList",
    covers: ["TransferList"],
    element: (ref) => <TransferList ref={asRef<HTMLDivElement>(ref)} items={[{ value: "a", label: "Alpha" }, { value: "b", label: "Beta" }]} defaultValue={["b"]} />,
  },
  {
    name: "TreeSelect",
    covers: ["TreeSelect"],
    element: (ref) => <TreeSelect ref={asRef<HTMLDivElement>(ref)} multiple defaultValue={["a1"]} nodes={[{ value: "a", label: "Group", children: [{ value: "a1", label: "One" }, { value: "a2", label: "Two" }] }]} />,
  },
  {
    name: "TreeView",
    covers: ["TreeView"],
    element: (ref) => <TreeView ref={asRef<HTMLDivElement>(ref)} label="Files" items={[{ id: "a", label: "a", children: [{ id: "b", label: "b" }] }]} defaultExpanded={["a"]} />,
  },
  {
    name: "TruncateMiddle",
    covers: ["TruncateMiddle"],
    element: (ref) => <TruncateMiddle ref={asRef<HTMLSpanElement>(ref)} text="quarterly-report-final-version-3.pdf" maxChars={22} />,
  },
  {
    name: "TypeToConfirm",
    covers: ["TypeToConfirm"],
    element: (ref) => <TypeToConfirm ref={asRef<HTMLDivElement>(ref)} resourceName="Sample" />,
  },
  {
    name: "TypingIndicator",
    covers: ["TypingIndicator"],
    element: (ref) => <TypingIndicator ref={asRef<HTMLDivElement>(ref)} users={[{ id: "a", name: "Ana" }]} />,
  },
  {
    name: "UndoToaster",
    covers: ["UndoToaster"],
    element: (ref) => <UndoToaster ref={asRef<HTMLElement>(ref)} scope="fixture" />,
  },
  {
    name: "UnitInput",
    covers: ["UnitInput"],
    element: (ref) => <UnitInput ref={asRef<HTMLInputElement>(ref)} aria-label="Height" defaultValue={180} />,
  },
  {
    name: "UnsavedChangesBar",
    covers: ["UnsavedChangesBar"],
    element: (ref) => <UnsavedChangesBar ref={asRef<HTMLDivElement>(ref)} changes={2} position="inline" onSave={() => undefined} />,
  },
  {
    name: "UpgradeCard",
    covers: ["UpgradeCard"],
    element: (ref) => <UpgradeCard ref={asRef<HTMLDivElement>(ref)} usage={{ used: 8, limit: 10, label: "Storage" }} />,
  },
  {
    name: "UploadQueue",
    covers: ["UploadQueue"],
    element: (ref) => <UploadQueue ref={asRef<HTMLDivElement>(ref)} items={[{ id: "a", name: "sample.pdf", size: 2048, status: "done" }]} />,
  },
  {
    name: "UsageMeter",
    covers: ["UsageMeter"],
    element: (ref) => <UsageMeter ref={asRef<HTMLDivElement>(ref)} label="Storage" value={4} max={10} unit="GB" />,
  },
  {
    name: "VanishInput",
    covers: ["VanishInput"],
    element: (ref) => <VanishInput ref={asRef<HTMLInputElement>(ref)} placeholders={["Search docs"]} />,
  },
  {
    name: "VariantPicker",
    covers: ["VariantPicker"],
    element: (ref) => (
      <VariantPicker
        ref={asRef<HTMLDivElement>(ref)}
        options={[{ name: "size", label: "Size", values: [{ value: "S" }, { value: "M" }] }]}
        variants={[{ options: { size: "S" }, stock: 0 }, { options: { size: "M" }, stock: 4 }]}
      />
    ),
  },
  {
    name: "VersionHistory",
    covers: ["VersionHistory"],
    element: (ref) => <VersionHistory ref={asRef<HTMLDivElement>(ref)} versions={[{ id: "v1", date: 0, author: { name: "Ada" } }]} />,
  },
  {
    name: "VideoChapters",
    covers: ["VideoChapters"],
    element: (ref) => <VideoChapters ref={asRef<HTMLDivElement>(ref)} src="/clip.mp4" duration={120} chapters={[{ start: 0, title: "Intro" }, { start: 45, title: "Setup" }]} />,
  },
  {
    name: "Watermark",
    covers: ["Watermark"],
    element: (ref) => <Watermark ref={asRef<HTMLDivElement>(ref)} text={["Draft", "Review copy"]}>Sample</Watermark>,
  },
  {
    name: "WaveformPlayer",
    covers: ["WaveformPlayer"],
    element: (ref) => <WaveformPlayer ref={asRef<HTMLDivElement>(ref)} src="/clip.mp3" duration={42} peaks={[0.2, 0.8, 0.5, 1, 0.3]} animate={false} />,
  },
  {
    name: "WeekScheduler",
    covers: ["WeekScheduler"],
    element: (ref) => (
      <WeekScheduler
        ref={asRef<HTMLDivElement>(ref)}
        defaultDate={new Date(2026, 9, 21)}
        defaultEvents={[{ id: "a", title: "Standup", start: new Date(2026, 9, 21, 9, 30), end: new Date(2026, 9, 21, 10) }]}
      />
    ),
  },
  {
    name: "WeekdayPicker",
    covers: ["WeekdayPicker"],
    element: (ref) => <WeekdayPicker ref={asRef<HTMLDivElement>(ref)} defaultValue={[1, 3, 5]} />,
  },
  {
    name: "WhatsNew",
    covers: ["WhatsNew"],
    element: (ref) => <WhatsNew ref={asRef<HTMLDivElement>(ref)} entries={[{ id: "a", title: "Sample", tag: "new" }]} />,
  },
  {
    name: "WhatsNewList",
    covers: ["WhatsNewList"],
    element: (ref) => <WhatsNewList ref={asRef<HTMLDivElement>(ref)} entries={[{ id: "a", title: "Sample", date: "Nov 12" }]} />,
  },
  {
    name: "WheelPicker",
    covers: ["WheelPicker"],
    element: (ref) => <WheelPicker ref={asRef<HTMLDivElement>(ref)} aria-label="Hour" options={["09", "10", "11"]} />,
  },
  {
    name: "Alert",
    covers: ["Alert"],
    element: (ref) => (
      <Alert ref={asRef<HTMLDivElement>(ref)} tone="warning" title="Heads up" live onDismiss={() => {}}>
        Body
      </Alert>
    ),
  },
  {
    name: "AllocationBar",
    covers: ["AllocationBar"],
    element: (ref) => <AllocationBar ref={asRef<HTMLDivElement>(ref)} segments={[{ id: "a", label: "Ads" }, { id: "b", label: "Email" }]} defaultValue={[60, 40]} />,
  },
  {
    name: "AmountPicker",
    covers: ["AmountPicker"],
    element: (ref) => <AmountPicker ref={asRef<HTMLDivElement>(ref)} presets={[5, 10]} />,
  },
  {
    name: "AnnouncementBar",
    covers: ["AnnouncementBar"],
    element: (ref) => (
      <AnnouncementBar
        ref={asRef<HTMLDivElement>(ref)}
        storageKey="fixture-announcement"
        messages={[
          { id: "a", content: "Version 2 is out", badge: "New", href: "#" },
          { id: "b", content: "Free shipping this week" },
        ]}
      />
    ),
  },
  {
    name: "ApiKeyManager",
    covers: ["ApiKeyManager"],
    element: (ref) => (
      <ApiKeyManager
        ref={asRef<HTMLElement>(ref)}
        now={Date.UTC(2026, 0, 31)}
        keys={[{ id: "k1", name: "CI deploys", prefix: "sk_live_", last4: "3f9a", createdAt: "2026-01-02T00:00:00Z", lastUsedAt: "2026-01-30T00:00:00Z" }]}
      />
    ),
  },
  {
    name: "ApprovalChain",
    covers: ["ApprovalChain"],
    element: (ref) => <ApprovalChain ref={asRef<HTMLDivElement>(ref)} steps={[{ id: "a", name: "Ana", status: "approved" }, { id: "b", name: "Finance", status: "pending" }]} />,
  },
  {
    name: "AssigneePicker",
    covers: ["AssigneePicker"],
    element: (ref) => <AssigneePicker ref={asRef<HTMLButtonElement>(ref)} people={[{ id: "ana", name: "Ana Souza" }]} defaultValue="ana" />,
  },
  {
    name: "AttachmentList",
    covers: ["AttachmentList"],
    element: (ref) => <AttachmentList ref={asRef<HTMLDivElement>(ref)} attachments={[{ id: "a", name: "notes.pdf", size: 1200 }]} />,
  },
  {
    name: "AvailabilityEditor",
    covers: ["AvailabilityEditor"],
    element: (ref) => <AvailabilityEditor ref={asRef<HTMLDivElement>(ref)} timezone="Europe/Berlin" hourCycle={24} defaultValue={{ mon: [{ start: "09:00", end: "17:00" }] }} />,
  },
  {
    name: "Avatar",
    covers: ["Avatar"],
    element: (ref) => <Avatar ref={asRef<HTMLSpanElement>(ref)} name="Ada Lovelace" status="online" />,
  },
  {
    name: "AvatarGroup",
    covers: ["AvatarGroup", "Avatar"],
    element: (ref) => (
      <AvatarGroup ref={asRef<HTMLDivElement>(ref)} max={2} size="sm">
        <Avatar name="Ada Lovelace" />
        <Avatar name="Grace Hopper" src="data:image/gif;base64,R0lGODlhAQABAAAAACw=" />
        <Avatar name="Alan Turing" />
      </AvatarGroup>
    ),
  },
  {
    name: "AvatarUpload",
    covers: ["AvatarUpload"],
    element: (ref) => <AvatarUpload ref={asRef<HTMLDivElement>(ref)} name="Rae Lin" />,
  },
  {
    name: "BackToTop",
    covers: ["BackToTop"],
    element: (ref) => <BackToTop ref={asRef<HTMLButtonElement>(ref)} />,
  },
  {
    name: "Badge",
    covers: ["Badge"],
    element: (ref) => (
      <Badge ref={asRef<HTMLSpanElement>(ref)} tone="success" dot pulse>
        Live
      </Badge>
    ),
  },
  {
    name: "BadgeGroup",
    covers: ["BadgeGroup"],
    element: (ref) => <BadgeGroup ref={asRef<HTMLDivElement>(ref)} badge="New">Sample</BadgeGroup>,
  },
  {
    name: "BentoGrid",
    covers: ["BentoGrid", "BentoCard"],
    element: (ref) => (
      <BentoGrid ref={asRef<HTMLDivElement>(ref)}>
        <BentoCard title="Analytics" description="Live metrics" href="#" />
      </BentoGrid>
    ),
  },
  {
    name: "BoardingPass",
    covers: ["BoardingPass"],
    element: (ref) => <BoardingPass ref={asRef<HTMLElement>(ref)} from={{ code: "LIS" }} to={{ code: "CPH" }} passenger="Sample" flight="NW 1" />,
  },
  {
    name: "BottomNav",
    covers: ["BottomNav"],
    element: (ref) => <BottomNav ref={asRef<HTMLElement>(ref)} position="static" items={[{ id: "a", label: "Home", icon: "H" }, { id: "b", label: "Inbox", icon: "I", badge: 2 }]} />,
  },
  {
    name: "BottomSheet",
    covers: ["BottomSheet"],
    ref: false,
    element: (ref) => (
      <BottomSheet ref={asRef<HTMLDivElement>(ref)} title="Filters">
        Sample
      </BottomSheet>
    ),
  },
  {
    name: "Breadcrumb",
    covers: ["Breadcrumb", "BreadcrumbItem"],
    element: (ref) => (
      <Breadcrumb ref={asRef<HTMLElement>(ref)} maxItems={3}>
        <BreadcrumbItem href="#home">Home</BreadcrumbItem>
        <BreadcrumbItem href="#docs">Docs</BreadcrumbItem>
        <BreadcrumbItem href="#components">Components</BreadcrumbItem>
        <BreadcrumbItem current>Breadcrumb</BreadcrumbItem>
      </Breadcrumb>
    ),
  },
  {
    name: "BulkActionBar",
    covers: ["BulkActionBar"],
    element: (ref) => <BulkActionBar ref={asRef<HTMLDivElement>(ref)} position="static" count={2} total={5} onSelectAll={() => {}} onClear={() => {}} actions={[{ id: "a", label: "Archive", onClick: () => {} }]} />,
  },
  {
    name: "BulkEditForm",
    covers: ["BulkEditForm"],
    element: (ref) => <BulkEditForm ref={asRef<HTMLDivElement>(ref)} rows={[{ a: "x" }, { a: "y" }]} fields={[{ id: "a", label: "Name" }]} onApply={() => {}} />,
  },
  {
    name: "Button",
    covers: ["Button"],
    element: (ref) => (
      <Button ref={asRef<HTMLButtonElement>(ref)} loading loadingText="Saving">
        Save
      </Button>
    ),
  },
  {
    name: "Button asChild",
    covers: ["Button"],
    element: (ref) => (
      <Button ref={asRef<HTMLButtonElement>(ref)} asChild variant="link">
        <a href="#docs">Docs</a>
      </Button>
    ),
  },
  {
    name: "ByteSizeInput",
    covers: ["ByteSizeInput"],
    element: (ref) => <ByteSizeInput ref={asRef<HTMLDivElement>(ref)} defaultValue={1610612736} max={2147483648} />,
  },
  {
    name: "Calendar",
    covers: ["Calendar"],
    element: (ref) => <Calendar ref={asRef<HTMLDivElement>(ref)} month="2024-03" defaultValue="2024-03-09" today="2024-03-12" />,
  },
  {
    name: "Card",
    covers: ["Card", "CardHeader", "CardTitle", "CardDescription", "CardContent", "CardFooter"],
    element: (ref) => (
      <Card ref={asRef<HTMLDivElement>(ref)} interactive>
        <CardHeader>
          <CardTitle>Title</CardTitle>
          <CardDescription>Description</CardDescription>
        </CardHeader>
        <CardContent>Content</CardContent>
        <CardFooter>Footer</CardFooter>
      </Card>
    ),
  },
  {
    name: "CardNav",
    covers: ["CardNav"],
    element: (ref) => <CardNav ref={asRef<HTMLElement>(ref)} groups={[{ title: "Product", links: [{ label: "Pricing", href: "#pricing" }] }]} />,
  },
  {
    name: "CardStack",
    covers: ["CardStack"],
    element: (ref) => (
      <CardStack
        ref={asRef<HTMLDivElement>(ref)}
        items={["One", "Two", "Three"]}
        renderCard={(text) => <div className="h-20 p-4">{text}</div>}
      />
    ),
  },
  {
    name: "Carousel",
    covers: ["Carousel", "CarouselContent", "CarouselItem", "CarouselPrevious", "CarouselNext", "CarouselDots"],
    element: (ref) => (
      <Carousel ref={asRef<HTMLElement>(ref)} aria-label="Sample">
        <CarouselContent>
          <CarouselItem>One</CarouselItem>
          <CarouselItem>Two</CarouselItem>
        </CarouselContent>
        <CarouselPrevious />
        <CarouselNext />
        <CarouselDots />
      </Carousel>
    ),
  },
  {
    name: "CartStepper",
    covers: ["CartStepper"],
    element: (ref) => <CartStepper ref={asRef<HTMLDivElement>(ref)} itemLabel="Apples" defaultValue={2} />,
  },
  {
    name: "Cascader",
    covers: ["Cascader"],
    element: (ref) => <Cascader ref={asRef<HTMLDivElement>(ref)} options={[{ value: "eu", label: "Europe", children: [{ value: "pt", label: "Portugal" }] }]} defaultValue={["eu", "pt"]} />,
  },
  {
    name: "CharCounter",
    covers: ["CharCounter"],
    element: (ref) => <CharCounter ref={asRef<HTMLSpanElement>(ref)} count={12} max={280} />,
  },
  {
    name: "ChatMessage",
    covers: ["ChatMessage"],
    element: (ref) => <ChatMessage ref={asRef<HTMLElement>(ref)} content={"Use **bold** and `code`."} onRetry={() => {}} />,
  },
  {
    name: "ChatScroller",
    covers: ["ChatScroller"],
    element: (ref) => (
      <ChatScroller ref={asRef<HTMLDivElement>(ref)} className="h-40">
        <p key="a">Hello</p>
        <p key="b">Hi there</p>
      </ChatScroller>
    ),
  },
  {
    name: "Chip static",
    covers: ["Chip"],
    element: (ref) => <Chip ref={asRef<HTMLElement>(ref)}>Static</Chip>,
  },
  {
    name: "Chip selectable",
    covers: ["Chip"],
    element: (ref) => (
      <Chip ref={asRef<HTMLElement>(ref)} defaultSelected>
        Selectable
      </Chip>
    ),
  },
  {
    name: "Chip removable",
    covers: ["Chip"],
    element: (ref) => (
      <Chip ref={asRef<HTMLElement>(ref)} onRemove={() => {}} removeLabel="Remove React">
        React
      </Chip>
    ),
  },
  {
    name: "Chip selectable and removable",
    covers: ["Chip"],
    element: (ref) => (
      <Chip ref={asRef<HTMLElement>(ref)} defaultSelected onRemove={() => {}} removeLabel="Remove Vue">
        Vue
      </Chip>
    ),
  },
  {
    name: "ChoiceCards",
    covers: ["ChoiceCards"],
    element: (ref) => <ChoiceCards ref={asRef<HTMLDivElement>(ref)} aria-label="Plan" options={[{ value: "a", label: "Starter" }, { value: "b", label: "Pro" }]} defaultValue={["a"]} />,
  },
  {
    name: "ClarifyingQuestions",
    covers: ["ClarifyingQuestions"],
    element: (ref) => (
      <ClarifyingQuestions ref={asRef<HTMLElement>(ref)} questions={[{ id: "q", prompt: "Which plan?", options: [{ value: "a", label: "Starter" }, { value: "b", label: "Pro" }] }]} />
    ),
  },
  {
    name: "ClayButton",
    covers: ["ClayButton"],
    element: (ref) => <ClayButton ref={asRef<HTMLButtonElement>(ref)}>Sample</ClayButton>,
  },
  {
    name: "CodeBlockTabs",
    covers: ["CodeBlockTabs"],
    element: (ref) => (
      <CodeBlockTabs ref={asRef<HTMLDivElement>(ref)} tabs={[{ label: "npm", code: "npm i x", language: "bash" }, { label: "pnpm", code: "pnpm add x", language: "bash" }]} />
    ),
  },
  {
    name: "Collapsible",
    covers: ["Collapsible", "CollapsibleTrigger", "CollapsibleContent"],
    element: (ref) => (
      <Collapsible ref={asRef<HTMLDivElement>(ref)} defaultOpen>
        <CollapsibleTrigger>Details</CollapsibleTrigger>
        <CollapsibleContent>Hidden text</CollapsibleContent>
      </Collapsible>
    ),
  },
  {
    name: "CollapsingHeader",
    covers: ["CollapsingHeader"],
    element: (ref) => <CollapsingHeader ref={asRef<HTMLElement>(ref)} title="Inbox" subtitle="3 unread" />,
  },
  {
    name: "ColorPicker",
    covers: ["ColorPicker"],
    element: (ref) => <ColorPicker ref={asRef<HTMLDivElement>(ref)} defaultValue="#22c55e" swatches={["#22c55e", "#0ea5e9"]} showAlpha />,
  },
  {
    name: "ColumnManager",
    covers: ["ColumnManager"],
    element: (ref) => (
      <ColumnManager
        ref={asRef<HTMLDivElement>(ref)}
        inline
        columns={[
          { id: "name", label: "Name", required: true },
          { id: "email", label: "Email" },
        ]}
      />
    ),
  },
  {
    name: "Combobox",
    covers: ["Combobox"],
    element: (ref) => <Combobox ref={asRef<HTMLInputElement>(ref)} aria-label="Fruit" options={["Apple", "Pear"]} defaultValue="Pear" />,
  },
  {
    name: "Command",
    covers: ["Command", "CommandInput", "CommandList", "CommandGroup", "CommandItem", "CommandEmpty", "CommandSeparator", "CommandPage"],
    element: (ref) => (
      <Command ref={asRef<HTMLDivElement>(ref)} label="Actions">
        <CommandInput aria-label="Search" />
        <CommandList>
          <CommandEmpty />
          <CommandGroup heading="Files">
            <CommandItem shortcut="⌘ N">New file</CommandItem>
            <CommandItem toPage="theme">Theme</CommandItem>
          </CommandGroup>
          <CommandSeparator />
          <CommandPage name="theme">
            <CommandItem>Dark</CommandItem>
          </CommandPage>
        </CommandList>
      </Command>
    ),
  },
  {
    name: "CommandMenu",
    covers: ["CommandMenu"],
    ref: false,
    element: (ref) => (
      <CommandMenu ref={asRef<HTMLDivElement>(ref)} hotkey={null}>
        <CommandInput aria-label="Search" />
      </CommandMenu>
    ),
  },
  {
    name: "CommandOutput",
    covers: ["CommandOutput"],
    element: (ref) => <CommandOutput ref={asRef<HTMLDivElement>(ref)} blocks={[{ command: "echo Sample", output: "Sample", exitCode: 0 }]} />,
  },
  {
    name: "CommentsThread",
    covers: ["CommentsThread"],
    element: (ref) => (
      <CommentsThread
        ref={asRef<HTMLElement>(ref)}
        currentUser={{ id: "me", name: "Sam Lee" }}
        comments={[{ id: "c1", author: { id: "a", name: "Ana Diaz" }, body: "Can we tighten this? @samlee", createdAt: 0 }]}
        now={60_000}
      />
    ),
  },
  {
    name: "ConflictResolver",
    covers: ["ConflictResolver"],
    element: (ref) => <ConflictResolver ref={asRef<HTMLDivElement>(ref)} fields={[{ key: "t", label: "Title", mine: "A", theirs: "B" }]} />,
  },
  {
    name: "ConnectionStatus",
    covers: ["ConnectionStatus"],
    element: (ref) => <ConnectionStatus ref={asRef<HTMLDivElement>(ref)} position="inline" online={false} pending={2} />,
  },
  {
    name: "ConsentBanner",
    covers: ["ConsentBanner"],
    element: (ref) => <ConsentBanner ref={asRef<HTMLDivElement>(ref)} position="inline" />,
  },
  {
    name: "ContextMenu",
    covers: ["ContextMenu", "ContextMenuTrigger", "ContextMenuContent", "ContextMenuItem"],
    element: (ref) => (
      <ContextMenu>
        <ContextMenuTrigger ref={asRef<HTMLDivElement>(ref)} tabIndex={0}>
          Right-click here
        </ContextMenuTrigger>
        <ContextMenuContent>
          <ContextMenuItem>Copy</ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>
    ),
  },
  {
    name: "ContextMeter",
    covers: ["ContextMeter", "ContextMeterPanel"],
    element: (ref) => <ContextMeter ref={asRef<HTMLDivElement>(ref)} defaultOpen used={1000} max={8000} />,
  },
  {
    name: "ConversationList",
    covers: ["ConversationList"],
    element: (ref) => <ConversationList ref={asRef<HTMLDivElement>(ref)} conversations={[{ id: "a", name: "Ada Lee", preview: "See you then", time: "9:41", unread: 2, pinned: true }, { id: "b", name: "Sam Ortiz", typing: true, time: "Tue" }]} />,
  },
  {
    name: "CopyButton",
    covers: ["CopyButton"],
    element: (ref) => <CopyButton ref={asRef<HTMLButtonElement>(ref)} value="npm i changelui" />,
  },
  {
    name: "CopyButton showLabel",
    covers: ["CopyButton"],
    element: (ref) => <CopyButton ref={asRef<HTMLButtonElement>(ref)} value={() => "x"} showLabel />,
  },
  {
    name: "CountBadge",
    covers: ["CountBadge"],
    element: (ref) => <CountBadge ref={asRef<HTMLSpanElement>(ref)} count={4} />,
  },
  {
    name: "Countdown",
    covers: ["Countdown"],
    element: (ref) => <Countdown ref={asRef<HTMLDivElement>(ref)} to="2030-01-01T00:00:00Z" />,
  },
  {
    name: "CouponTicket",
    covers: ["CouponTicket"],
    element: (ref) => <CouponTicket ref={asRef<HTMLDivElement>(ref)} code="SAMPLE10" discount="10%" title="Sample" />,
  },
  {
    name: "CronEditor",
    covers: ["CronEditor"],
    element: (ref) => <CronEditor ref={asRef<HTMLDivElement>(ref)} defaultValue="0 9 * * 1-5" />,
  },
  {
    name: "CsvMapper",
    covers: ["CsvMapper"],
    element: (ref) => <CsvMapper ref={asRef<HTMLDivElement>(ref)} columns={["Email"]} fields={[{ key: "email", label: "Email" }]} />,
  },
  {
    name: "CurrencyInput",
    covers: ["CurrencyInput"],
    element: (ref) => <CurrencyInput ref={asRef<HTMLInputElement>(ref)} aria-label="Amount" defaultValue={12.5} locale="en-US" />,
  },
  {
    name: "DatePicker",
    covers: ["DatePicker"],
    element: (ref) => <DatePicker ref={asRef<HTMLInputElement>(ref)} aria-label="Date" defaultValue="2024-03-09" />,
  },
  {
    name: "DateStepper",
    covers: ["DateStepper"],
    element: (ref) => <DateStepper ref={asRef<HTMLDivElement>(ref)} today="2026-11-16" />,
  },
  {
    name: "DateTile",
    covers: ["DateTile"],
    element: (ref) => <DateTile ref={asRef<HTMLTimeElement>(ref)} date="2026-03-14" relative={false} />,
  },
  {
    name: "DeliveryEstimate",
    covers: ["DeliveryEstimate"],
    element: (ref) => <DeliveryEstimate ref={asRef<HTMLDivElement>(ref)} cutoff="2026-12-01T18:00:00Z" arrival="Tomorrow" />,
  },
  {
    name: "DensityToggle",
    covers: ["DensityToggle"],
    element: (ref) => <DensityToggle ref={asRef<HTMLDivElement>(ref)} />,
  },
  {
    name: "DescriptionList",
    covers: ["DescriptionList"],
    element: (ref) => <DescriptionList ref={asRef<HTMLDListElement>(ref)} items={[{ term: "Order", value: "#1042" }]} />,
  },
  {
    name: "DeviceFrame",
    covers: ["DeviceFrame"],
    element: (ref) => <DeviceFrame ref={asRef<HTMLDivElement>(ref)}>Sample</DeviceFrame>,
  },
  {
    name: "IconButton",
    covers: ["IconButton"],
    element: (ref) => (
      <IconButton ref={asRef<HTMLButtonElement>(ref)} aria-label="Close" shape="circle">
        x
      </IconButton>
    ),
  },
  {
    name: "ImageCompare",
    covers: ["ImageCompare"],
    element: (ref) => <ImageCompare ref={asRef<HTMLDivElement>(ref)} before={<div>Before</div>} after={<div>After</div>} />,
  },
  {
    name: "ImageCropper",
    covers: ["ImageCropper"],
    element: (ref) => <ImageCropper ref={asRef<HTMLDivElement>(ref)} src="data:image/gif;base64,R0lGODlhAQABAAAAACw=" alt="Sample" />,
  },
  {
    name: "IndexScrubber",
    covers: ["IndexScrubber"],
    element: (ref) => <IndexScrubber ref={asRef<HTMLDivElement>(ref)} onSelect={() => {}} />,
  },
  {
    name: "InfiniteList",
    covers: ["InfiniteList"],
    element: (ref) => (
      <InfiniteList ref={asRef<HTMLDivElement>(ref)} hasMore={false}>
        <li>Sample</li>
      </InfiniteList>
    ),
  },
  {
    name: "InlineCitation",
    covers: ["InlineCitation"],
    element: (ref) => <InlineCitation ref={asRef<HTMLAnchorElement>(ref)} index={1} source={{ title: "Sample", url: "https://example.com" }} />,
  },
  {
    name: "Sources",
    covers: ["Sources"],
    element: (ref) => <Sources ref={asRef<HTMLDivElement>(ref)} sources={[{ title: "Sample", url: "https://example.com" }]} />,
  },
  {
    name: "InlineConfirm",
    covers: ["InlineConfirm"],
    element: (ref) => <InlineConfirm ref={asRef<HTMLDivElement>(ref)}>Delete</InlineConfirm>,
  },
  {
    name: "InlineEdit",
    covers: ["InlineEdit"],
    element: (ref) => <InlineEdit ref={asRef<HTMLDivElement>(ref)} label="Name" defaultValue="Sample" />,
  },
  {
    name: "Kbd",
    covers: ["Kbd"],
    element: (ref) => <Kbd ref={asRef<HTMLElement>(ref)}>K</Kbd>,
  },
  {
    name: "KeyValueEditor",
    covers: ["KeyValueEditor"],
    element: (ref) => <KeyValueEditor ref={asRef<HTMLDivElement>(ref)} defaultValue={[{ id: "r1", key: "API_URL", value: "https://example.com" }]} />,
  },
  {
    name: "KeycapButton",
    covers: ["KeycapButton"],
    element: (ref) => <KeycapButton ref={asRef<HTMLButtonElement>(ref)} keys="mod+k">Search</KeycapButton>,
  },
  {
    name: "LabelPicker",
    covers: ["LabelPicker"],
    element: (ref) => <LabelPicker ref={asRef<HTMLDivElement>(ref)} options={[{ id: "bug", name: "bug", color: "var(--pui-danger)" }]} />,
  },
  {
    name: "Lightbox",
    covers: ["Lightbox", "LightboxTrigger"],
    element: (ref) => (
      <Lightbox
        ref={asRef<HTMLDivElement>(ref)}
        images={[
          { src: "data:image/gif;base64,R0lGODlhAQABAAAAACw=", alt: "One" },
          { src: "data:image/gif;base64,R0lGODlhAQABAAAAACw=#2", alt: "Two" },
        ]}
      >
        <LightboxTrigger index={0} />
        <LightboxTrigger index={1} />
      </Lightbox>
    ),
  },
  {
    name: "LikertScale",
    covers: ["LikertScale"],
    element: (ref) => <LikertScale ref={asRef<HTMLFieldSetElement>(ref)} legend="Survey" statements={[{ id: "a", label: "Easy to use" }]} />,
  },
  {
    name: "LineItemsEditor",
    covers: ["LineItemsEditor"],
    element: (ref) => <LineItemsEditor ref={asRef<HTMLDivElement>(ref)} defaultItems={[{ id: "1", description: "Design", quantity: 2, price: 100 }]} />,
  },
  {
    name: "LinkPreview",
    covers: ["LinkPreview"],
    element: (ref) => (
      <LinkPreview ref={asRef<HTMLAnchorElement>(ref)} href="https://example.com/post" meta={{ title: "Post" }}>
        Sample
      </LinkPreview>
    ),
  },
  {
    name: "LocalePicker",
    covers: ["LocalePicker"],
    element: (ref) => <LocalePicker ref={asRef<HTMLDivElement>(ref)} locales={["en-US", "de-DE"]} />,
  },
  {
    name: "LogViewer",
    covers: ["LogViewer"],
    element: (ref) => <LogViewer ref={asRef<HTMLElement>(ref)} title="Build" lines={[{ id: 1, time: 0, level: "info", message: "Starting build" }]} />,
  },
  {
    name: "MarkdownEditor",
    covers: ["MarkdownEditor"],
    element: (ref) => <MarkdownEditor ref={asRef<HTMLDivElement>(ref)} defaultValue="Some **bold** text" />,
  },
  {
    name: "MasonryGrid",
    covers: ["MasonryGrid"],
    element: (ref) => (
      <MasonryGrid ref={asRef<HTMLDivElement>(ref)} aria-label="Photos">
        <div key="a">One</div>
        <div key="b">Two</div>
      </MasonryGrid>
    ),
  },
  {
    name: "MatchHighlight",
    covers: ["MatchHighlight"],
    element: (ref) => <MatchHighlight ref={asRef<HTMLSpanElement>(ref)} text="Design system tokens" query="sys" />,
  },
  {
    name: "MeetingCard",
    covers: ["MeetingCard"],
    element: (ref) => <MeetingCard ref={asRef<HTMLElement>(ref)} title="Sync" start={0} end={60_000} />,
  },
  {
    name: "MentionInput",
    covers: ["MentionInput"],
    element: (ref) => (
      <MentionInput
        ref={asRef<HTMLTextAreaElement>(ref)}
        aria-label="Comment"
        defaultValue="Ping @[Ada Lovelace](ada)"
        triggers={{ "@": { label: "People", items: [{ id: "ada", label: "Ada Lovelace" }] } }}
      />
    ),
  },
  {
    name: "MenuToggle",
    covers: ["MenuToggle"],
    element: (ref) => <MenuToggle ref={asRef<HTMLButtonElement>(ref)} />,
  },
  {
    name: "Menubar",
    covers: ["Menubar"],
    element: (ref) => <Menubar ref={asRef<HTMLDivElement>(ref)} menus={[{ label: "File", items: [{ label: "New" }] }]} />,
  },
  {
    name: "MessageList",
    covers: ["MessageList"],
    element: (ref) => <MessageList ref={asRef<HTMLDivElement>(ref)} messages={[{ id: "1", from: "Ada", subject: "Sample", time: "9:41" }]} />,
  },
  {
    name: "ModelSelector",
    covers: ["ModelSelector"],
    element: (ref) => <ModelSelector ref={asRef<HTMLInputElement>(ref)} aria-label="Model" models={[{ id: "m", name: "Model", provider: "Lab" }]} />,
  },
  {
    name: "MonthPicker",
    covers: ["MonthPicker"],
    element: (ref) => <MonthPicker ref={asRef<HTMLDivElement>(ref)} defaultYear={2025} defaultValue="2025-03" />,
  },
  {
    name: "MoodSlider",
    covers: ["MoodSlider"],
    element: (ref) => <MoodSlider ref={asRef<HTMLDivElement>(ref)} defaultValue={3} />,
  },
  {
    name: "MorphingDialog",
    covers: [
      "MorphingDialog",
      "MorphingDialogTrigger",
      "MorphingDialogContent",
      "MorphingDialogImage",
      "MorphingDialogTitle",
      "MorphingDialogSubtitle",
      "MorphingDialogDescription",
      "MorphingDialogClose",
    ],
    element: (ref) => (
      <MorphingDialog>
        <MorphingDialogTrigger ref={asRef<HTMLButtonElement>(ref)}>
          <MorphingDialogImage src="data:image/gif;base64,R0lGODlhAQABAAAAACw=" alt="Sample" />
          <MorphingDialogTitle>Sample</MorphingDialogTitle>
          <MorphingDialogSubtitle>Subtitle</MorphingDialogSubtitle>
        </MorphingDialogTrigger>
        <MorphingDialogContent>
          <MorphingDialogTitle>Sample</MorphingDialogTitle>
          <MorphingDialogDescription>Description</MorphingDialogDescription>
          <MorphingDialogClose />
        </MorphingDialogContent>
      </MorphingDialog>
    ),
  },
  {
    name: "MultiSelect",
    covers: ["MultiSelect"],
    element: (ref) => (
      <MultiSelect ref={asRef<HTMLDivElement>(ref)} aria-label="Tags" options={["React", "Vue"]} defaultValue={["React"]} />
    ),
  },
  {
    name: "NaturalDateInput",
    covers: ["NaturalDateInput"],
    element: (ref) => <NaturalDateInput ref={asRef<HTMLDivElement>(ref)} defaultValue="2026-12-24" />,
  },
  {
    name: "NavigationMenu",
    covers: [
      "NavigationMenu",
      "NavigationMenuList",
      "NavigationMenuItem",
      "NavigationMenuTrigger",
      "NavigationMenuContent",
      "NavigationMenuLink",
    ],
    element: (ref) => (
      <NavigationMenu ref={asRef<HTMLElement>(ref)}>
        <NavigationMenuList>
          <NavigationMenuItem value="products">
            <NavigationMenuTrigger>Products</NavigationMenuTrigger>
            <NavigationMenuContent>
              <NavigationMenuLink href="#a">Analytics</NavigationMenuLink>
            </NavigationMenuContent>
          </NavigationMenuItem>
          <NavigationMenuItem>
            <NavigationMenuLink href="#pricing" active>
              Pricing
            </NavigationMenuLink>
          </NavigationMenuItem>
        </NavigationMenuList>
      </NavigationMenu>
    ),
  },
  {
    name: "NavigationRail",
    covers: ["NavigationRail"],
    element: (ref) => <NavigationRail ref={asRef<HTMLElement>(ref)} items={[{ id: "a", label: "Home", icon: "H" }, { id: "b", label: "Inbox", icon: "I", badge: 3 }]} />,
  },
  {
    name: "NotificationCenter",
    covers: ["NotificationCenter"],
    element: (ref) => <NotificationCenter ref={asRef<HTMLDivElement>(ref)} defaultOpen items={[{ id: "a", title: "Sample", time: 0 }]} now={0} />,
  },
  {
    name: "NotificationList",
    covers: ["NotificationList"],
    element: (ref) => <NotificationList ref={asRef<HTMLDivElement>(ref)} items={[{ id: "a", title: "Sample", time: 0 }]} now={0} />,
  },
  {
    name: "NpsSurvey",
    covers: ["NpsSurvey"],
    element: (ref) => <NpsSurvey ref={asRef<HTMLDivElement>(ref)} />,
  },
  {
    name: "NumberInput",
    covers: ["NumberInput"],
    element: (ref) => <NumberInput ref={asRef<HTMLDivElement>(ref)} aria-label="Quantity" defaultValue={2} min={0} max={10} />,
  },
  {
    name: "OnboardingChecklist",
    covers: ["OnboardingChecklist"],
    element: (ref) => <OnboardingChecklist ref={asRef<HTMLElement>(ref)} steps={[{ id: "a", title: "Sample", done: true }, { id: "b", title: "Next" }]} />,
  },
  {
    name: "OptimisticList",
    covers: ["OptimisticList"],
    element: (ref) => (
      <OptimisticList
        ref={asRef<HTMLDivElement>(ref)}
        label="Tasks"
        defaultItems={[{ id: "1", text: "Write the brief", done: true }]}
        onCreate={async (text) => ({ id: text, text })}
        onUpdate={async () => undefined}
        onDelete={async () => undefined}
      />
    ),
  },
  {
    name: "OrderSummary",
    covers: ["OrderSummary"],
    element: (ref) => <OrderSummary ref={asRef<HTMLDivElement>(ref)} items={[{ id: "a", name: "Mug", price: 12, quantity: 1 }]} />,
  },
  {
    name: "OrderTracker",
    covers: ["OrderTracker"],
    element: (ref) => <OrderTracker ref={asRef<HTMLDivElement>(ref)} current={2} />,
  },
  {
    name: "OtpInput",
    covers: ["OtpInput"],
    element: (ref) => <OtpInput ref={asRef<HTMLDivElement>(ref)} defaultValue="12" />,
  },
  {
    name: "OverflowToolbar",
    covers: ["OverflowToolbar"],
    element: (ref) => <OverflowToolbar ref={asRef<HTMLDivElement>(ref)} actions={[{ id: "a", label: "Alpha" }, { id: "b", label: "Beta" }]} />,
  },
  {
    name: "PageDots",
    covers: ["PageDots"],
    element: (ref) => <PageDots ref={asRef<HTMLDivElement>(ref)} count={12} defaultValue={5} />,
  },
  {
    name: "PageHeader",
    covers: ["PageHeader"],
    element: (ref) => <PageHeader ref={asRef<HTMLElement>(ref)} title="Projects" />,
  },
  {
    name: "Pagination",
    covers: ["Pagination"],
    element: (ref) => <Pagination ref={asRef<HTMLElement>(ref)} count={12} defaultPage={5} />,
  },
  {
    name: "PanZoom",
    covers: ["PanZoom"],
    element: (ref) => <PanZoom ref={asRef<HTMLDivElement>(ref)}>Sample</PanZoom>,
  },
  {
    name: "PasswordGenerator",
    covers: ["PasswordGenerator"],
    element: (ref) => <PasswordGenerator ref={asRef<HTMLDivElement>(ref)} />,
  },
  {
    name: "PasswordInput",
    covers: ["PasswordInput"],
    element: (ref) => <PasswordInput ref={asRef<HTMLInputElement>(ref)} aria-label="Password" strength />,
  },
  {
    name: "PathInput",
    covers: ["PathInput"],
    element: (ref) => (
      <PathInput ref={asRef<HTMLDivElement>(ref)} folders={[{ name: "Docs" }]} defaultValue={["Docs"]} />
    ),
  },
  {
    name: "PaymentCardInput",
    covers: ["PaymentCardInput"],
    element: (ref) => <PaymentCardInput ref={asRef<HTMLDivElement>(ref)} defaultValue={{ number: "4242424242424242", expiry: "12/30" }} />,
  },
  {
    name: "PaymentMethodPicker",
    covers: ["PaymentMethodPicker"],
    element: (ref) => <PaymentMethodPicker ref={asRef<HTMLDivElement>(ref)} methods={[{ id: "v", brand: "visa", last4: "4242" }]} />,
  },
  {
    name: "PermissionMatrix",
    covers: ["PermissionMatrix"],
    element: (ref) => <PermissionMatrix ref={asRef<HTMLDivElement>(ref)} roles={[{ id: "r", name: "Role" }]} resources={[{ id: "x", name: "Res" }]} />,
  },
  {
    name: "PhoneInput",
    covers: ["PhoneInput"],
    element: (ref) => <PhoneInput ref={asRef<HTMLInputElement>(ref)} aria-label="Phone" defaultValue="+14155550132" />,
  },
  {
    name: "PillNav",
    covers: ["PillNav"],
    element: (ref) => <PillNav ref={asRef<HTMLElement>(ref)} items={[{ value: "a", label: "One" }, { value: "b", label: "Two" }]} />,
  },
  {
    name: "PinPad",
    covers: ["PinPad"],
    element: (ref) => <PinPad ref={asRef<HTMLDivElement>(ref)} />,
  },
  {
    name: "Poll",
    covers: ["Poll"],
    element: (ref) => <Poll ref={asRef<HTMLDivElement>(ref)} question="Sample?" options={[{ id: "a", label: "A", votes: 2 }, { id: "b", label: "B" }]} />,
  },
  {
    name: "Progress",
    covers: ["Progress"],
    element: (ref) => <Progress ref={asRef<HTMLDivElement>(ref)} value={42} showValue striped />,
  },
  {
    name: "Progress indeterminate",
    covers: ["Progress"],
    element: (ref) => <Progress ref={asRef<HTMLDivElement>(ref)} />,
  },
  {
    name: "CircularProgress",
    covers: ["CircularProgress"],
    element: (ref) => <CircularProgress ref={asRef<HTMLDivElement>(ref)} value={60} showValue />,
  },
  {
    name: "ProgressCircle",
    covers: ["ProgressCircle"],
    element: (ref) => <ProgressCircle ref={asRef<HTMLDivElement>(ref)} value={64} />,
  },
  {
    name: "ProgressiveImage",
    covers: ["ProgressiveImage"],
    element: (ref) => <ProgressiveImage ref={asRef<HTMLDivElement>(ref)} alt="Mountain lake" width={800} height={600} color="#8aa" />,
  },
  {
    name: "PromptInput",
    covers: ["PromptInput"],
    element: (ref) => <PromptInput ref={asRef<HTMLFormElement>(ref)} defaultValue="Sample" />,
  },
  {
    name: "PromptQueue",
    covers: ["PromptQueue"],
    element: (ref) => <PromptQueue ref={asRef<HTMLElement>(ref)} running items={[{ id: "1", text: "Also add tests" }]} onItemsChange={() => {}} />,
  },
  {
    name: "PromptSuggestions",
    covers: ["PromptSuggestions"],
    element: (ref) => <PromptSuggestions ref={asRef<HTMLDivElement>(ref)} groups={[{ id: "write", label: "Write", suggestions: ["Draft an email about [topic]"] }]} />,
  },
  {
    name: "PullToRefresh",
    covers: ["PullToRefresh", "PullToRefreshTrigger"],
    element: (ref) => (
      <PullToRefresh ref={asRef<HTMLDivElement>(ref)} onRefresh={() => {}}>
        <PullToRefreshTrigger />
      </PullToRefresh>
    ),
  },
  {
    name: "QueryBuilder",
    covers: ["QueryBuilder"],
    element: (ref) => <QueryBuilder ref={asRef<HTMLDivElement>(ref)} fields={[{ name: "a", label: "Alpha" }]} defaultValue={{ id: "root", combinator: "and", rules: [{ id: "r", field: "a", operator: "eq", value: "x" }] }} />,
  },
  {
    name: "RippleButton",
    covers: ["RippleButton"],
    element: (ref) => <RippleButton ref={asRef<HTMLButtonElement>(ref)}>Ripple</RippleButton>,
  },
  {
    name: "RotaryKnob",
    covers: ["RotaryKnob"],
    element: (ref) => <RotaryKnob ref={asRef<HTMLDivElement>(ref)} label="Sample" defaultValue={40} />,
  },
  {
    name: "SaveStatus",
    covers: ["SaveStatus"],
    element: (ref) => <SaveStatus ref={asRef<HTMLDivElement>(ref)} state="saving" />,
  },
  {
    name: "SavedViews",
    covers: ["SavedViews"],
    element: (ref) => <SavedViews ref={asRef<HTMLDivElement>(ref)} views={[{ id: "a", name: "Sample" }]} />,
  },
  {
    name: "ScopeSwitcher",
    covers: ["ScopeSwitcher"],
    element: (ref) => <ScopeSwitcher ref={asRef<HTMLElement>(ref)} levels={[{ label: "Team", options: [{ id: "a", name: "Acme" }] }, { label: "Project", options: [{ id: "web", name: "Web" }] }]} />,
  },
  {
    name: "ScrollArea",
    covers: ["ScrollArea"],
    element: (ref) => <ScrollArea ref={asRef<HTMLDivElement>(ref)} label="List">Sample</ScrollArea>,
  },
  {
    name: "ScrollFade",
    covers: ["ScrollFade"],
    element: (ref) => (
      <ScrollFade ref={asRef<HTMLDivElement>(ref)} label="Tags">
        Sample
      </ScrollFade>
    ),
  },
  {
    name: "ScrubInput",
    covers: ["ScrubInput"],
    element: (ref) => <ScrubInput ref={asRef<HTMLDivElement>(ref)} label="Width" defaultValue={24} unit="px" />,
  },
  {
    name: "SeatPicker",
    covers: ["SeatPicker"],
    element: (ref) => (
      <SeatPicker
        ref={asRef<HTMLDivElement>(ref)}
        tiers={[{ id: "std", label: "Standard", price: 40 }]}
        rows={[
          { label: "A", seats: [{ id: "A1" }, null, { id: "A2", taken: true }] },
          { label: "B", seats: [{ id: "B1", accessible: true }, null, { id: "B2" }] },
        ]}
      />
    ),
  },
  {
    name: "SecretField",
    covers: ["SecretField"],
    element: (ref) => <SecretField ref={asRef<HTMLDivElement>(ref)} label="API key" value="sk_test_123456" />,
  },
  {
    name: "Separator",
    covers: ["Separator"],
    element: (ref) => <Separator ref={asRef<HTMLDivElement>(ref)} label="OR" decorative={false} />,
  },
  {
    name: "SessionTimeout",
    covers: ["SessionTimeout"],
    element: (ref) => <SessionTimeout ref={asRef<HTMLDivElement>(ref)} variant="inline" channel={null} />,
  },
  {
    name: "SettingsList",
    covers: ["SettingsList"],
    element: (ref) => <SettingsList ref={asRef<HTMLDivElement>(ref)} sections={[{ id: "g", rows: [{ id: "r", type: "value", label: "Version", value: "1.0" }] }]} />,
  },
  {
    name: "ShareAccess",
    covers: ["ShareAccess"],
    element: (ref) => <ShareAccess ref={asRef<HTMLDivElement>(ref)} link="https://example.com/s/abc" />,
  },
  {
    name: "ShareButton",
    covers: ["ShareButton"],
    element: (ref) => <ShareButton ref={asRef<HTMLDivElement>(ref)} url="https://example.com/post" title="Sample" />,
  },
  {
    name: "ShimmerButton",
    covers: ["ShimmerButton"],
    element: (ref) => <ShimmerButton ref={asRef<HTMLButtonElement>(ref)}>Shimmer</ShimmerButton>,
  },
  {
    name: "ShortcutSheet",
    covers: ["ShortcutSheet"],
    element: (ref) => (
      <ShortcutSheet ref={asRef<HTMLDivElement>(ref)} defaultOpen groups={[{ title: "General", shortcuts: [{ keys: "mod+k", label: "Search" }] }]} />
    ),
  },
  {
    name: "Sidebar",
    covers: ["SidebarProvider", "Sidebar", "SidebarContent", "SidebarGroup", "SidebarItem", "SidebarInset", "SidebarTrigger"],
    element: (ref) => (
      <SidebarProvider ref={asRef<HTMLDivElement>(ref)}>
        <Sidebar label="Main">
          <SidebarContent>
            <SidebarGroup label="Workspace">
              <SidebarItem href="#inbox" active>
                Inbox
              </SidebarItem>
            </SidebarGroup>
          </SidebarContent>
        </Sidebar>
        <SidebarInset>
          <SidebarTrigger />
        </SidebarInset>
      </SidebarProvider>
    ),
  },
  {
    name: "SignaturePad",
    covers: ["SignaturePad"],
    element: (ref) => <SignaturePad ref={asRef<HTMLDivElement>(ref)} />,
  },
  {
    name: "Skeleton",
    covers: ["Skeleton"],
    element: (ref) => <Skeleton ref={asRef<HTMLDivElement>(ref)} shape="text" lines={3} />,
  },
  {
    name: "SketchLoader",
    covers: ["SketchLoader"],
    element: (ref) => <SketchLoader ref={asRef<HTMLDivElement>(ref)} value={0.4} stages={["Reading", "Drafting"]} />,
  },
  {
    name: "SlideToConfirm",
    covers: ["SlideToConfirm"],
    element: (ref) => <SlideToConfirm ref={asRef<HTMLDivElement>(ref)} onConfirm={() => {}} />,
  },
  {
    name: "Spinner",
    covers: ["Spinner"],
    element: (ref) => <Spinner ref={asRef<HTMLSpanElement>(ref)} variant="dots" />,
  },
  {
    name: "SplitButton",
    covers: ["SplitButton"],
    element: (ref) => <SplitButton ref={asRef<HTMLDivElement>(ref)} options={[{ value: "a", label: "Sample" }]} />,
  },
  {
    name: "SpotlightTour",
    covers: ["SpotlightTour"],
    element: () => <SpotlightTour steps={[{ title: "Welcome" }]} />,
    ref: false,
  },
  {
    name: "StackTrace",
    covers: ["StackTrace"],
    element: (ref) => <StackTrace ref={asRef<HTMLElement>(ref)} trace={"Error: boom\n    at run (src/app.ts:1:2)"} />,
  },
  {
    name: "StaggeredMenu",
    covers: ["StaggeredMenu"],
    element: (ref) => <StaggeredMenu ref={asRef<HTMLDivElement>(ref)} items={[{ label: "Work", href: "#work" }]} />,
  },
  {
    name: "StatusButton",
    covers: ["StatusButton"],
    element: (ref) => <StatusButton ref={asRef<HTMLButtonElement>(ref)}>Sample</StatusButton>,
  },
  {
    name: "StatusPicker",
    covers: ["StatusPicker"],
    element: (ref) => <StatusPicker ref={asRef<HTMLDivElement>(ref)} defaultValue="in-progress" />,
  },
  {
    name: "StepUpAuth",
    covers: ["StepUpAuth"],
    element: (ref) => <StepUpAuth ref={asRef<HTMLDivElement>(ref)} onVerify={() => true} />,
  },
  {
    name: "Stepper",
    covers: ["Stepper", "StepperItem"],
    element: (ref) => (
      <Stepper ref={asRef<HTMLOListElement>(ref)} defaultValue={1} aria-label="Progress">
        <StepperItem title="One" />
        <StepperItem title="Two" />
      </Stepper>
    ),
  },
  {
    name: "StickyCta",
    covers: ["StickyCta"],
    element: (ref) => (
      <StickyCta ref={asRef<HTMLDivElement>(ref)} open>
        Sample
      </StickyCta>
    ),
  },
  {
    name: "StickyNotes",
    covers: ["StickyNotes"],
    element: (ref) => <StickyNotes ref={asRef<HTMLDivElement>(ref)} defaultNotes={[{ id: "a", text: "Sample", x: 0, y: 0 }]} />,
  },
  {
    name: "StockIndicator",
    covers: ["StockIndicator"],
    element: (ref) => <StockIndicator ref={asRef<HTMLDivElement>(ref)} quantity={3} />,
  },
  {
    name: "StoreHours",
    covers: ["StoreHours"],
    element: (ref) => <StoreHours ref={asRef<HTMLDivElement>(ref)} hours={[{ day: 1, open: "09:00", close: "17:00" }]} />,
  },
  {
    name: "StoryViewer",
    covers: ["StoryViewer"],
    element: (ref) => <StoryViewer ref={asRef<HTMLDivElement>(ref)} autoPlay={false} stories={[{ id: "a", label: "Sample", content: "Sample" }]} />,
  },
  {
    name: "StreakCounter",
    covers: ["StreakCounter"],
    element: (ref) => <StreakCounter ref={asRef<HTMLDivElement>(ref)} days={["2026-01-01", "2026-01-02"]} today="2026-01-02" freezes={1} />,
  },
  {
    name: "SubagentList",
    covers: ["SubagentList"],
    element: (ref) => (
      <SubagentList ref={asRef<HTMLElement>(ref)} now={10_000} agents={[{ id: "a", name: "Researcher", status: "running", startedAt: 0, tokens: 1200 }]} />
    ),
  },
  {
    name: "SwatchFan",
    covers: ["SwatchFan"],
    element: (ref) => <SwatchFan ref={asRef<HTMLDivElement>(ref)} aria-label="Sample" swatches={[{ value: "a", label: "Sample", colors: ["currentColor"] }]} />,
  },
  {
    name: "SwipeActions",
    covers: ["SwipeActions"],
    element: (ref) => <SwipeActions ref={asRef<HTMLDivElement>(ref)} trailing={[{ id: "archive", label: "Archive" }]}>Sample</SwipeActions>,
  },
  {
    name: "Checkbox",
    covers: ["Checkbox"],
    element: (ref) => (
      <Checkbox ref={asRef<HTMLButtonElement>(ref)} aria-label="Accept" defaultChecked="indeterminate" name="accept" />
    ),
  },
  {
    name: "Checkpoint",
    covers: ["Checkpoint"],
    element: (ref) => <Checkpoint ref={asRef<HTMLDivElement>(ref)} label="Before refactor" changes={{ messages: 2 }} />,
  },
  {
    name: "Input",
    covers: ["Input"],
    element: (ref) => (
      <Input ref={asRef<HTMLInputElement>(ref)} aria-label="Email" placeholder="you@example.com" leadingIcon={<span />} />
    ),
  },
  {
    name: "InputGroup",
    covers: ["InputGroup", "InputGroupAddon", "InputGroupInput", "InputGroupTextarea", "InputGroupButton", "InputGroupText"],
    element: (ref) => (
      <InputGroup ref={asRef<HTMLDivElement>(ref)}>
        <InputGroupAddon>
          <InputGroupText>$</InputGroupText>
        </InputGroupAddon>
        <InputGroupInput aria-label="Amount" />
        <InputGroupTextarea aria-label="Note" />
        <InputGroupAddon align="block-end">
          <InputGroupButton>Send</InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
    ),
  },
  {
    name: "IntegrationCard",
    covers: ["IntegrationCard"],
    element: (ref) => <IntegrationCard ref={asRef<HTMLElement>(ref)} name="Calendar" description="Sync events" scopes={["Read events"]} />,
  },
  {
    name: "InterestPicker",
    covers: ["InterestPicker"],
    element: (ref) => <InterestPicker ref={asRef<HTMLDivElement>(ref)} options={[{ id: "a", label: "A", related: [{ id: "a1", label: "A1" }] }, { id: "b", label: "B" }]} />,
  },
  {
    name: "IntroCarousel",
    covers: ["IntroCarousel"],
    element: (ref) => <IntroCarousel ref={asRef<HTMLElement>(ref)} slides={[{ title: "Welcome" }]} />,
  },
  {
    name: "InviteMembers",
    covers: ["InviteMembers"],
    element: (ref) => <InviteMembers ref={asRef<HTMLDivElement>(ref)} defaultValue="ana@example.com" />,
  },
  {
    name: "InvoiceList",
    covers: ["InvoiceList"],
    element: (ref) => <InvoiceList ref={asRef<HTMLDivElement>(ref)} invoices={[{ id: "a", number: "INV-1", date: "2024-01-01", amount: 10, status: "paid" }]} />,
  },
  {
    name: "IpAllowlist",
    covers: ["IpAllowlist"],
    element: (ref) => <IpAllowlist ref={asRef<HTMLDivElement>(ref)} defaultValue={[{ id: "a", cidr: "203.0.113.0/24" }]} />,
  },
  {
    name: "JsonViewer",
    covers: ["JsonViewer"],
    element: (ref) => <JsonViewer ref={asRef<HTMLDivElement>(ref)} data={{ a: 1, b: [true, null] }} />,
  },
  {
    name: "KanbanBoard",
    covers: ["KanbanBoard"],
    element: (ref) => <KanbanBoard ref={asRef<HTMLDivElement>(ref)} columns={[{ id: "a", title: "A" }]} defaultCards={[{ id: "1", columnId: "a", title: "Card" }]} />,
  },
  {
    name: "RadioGroup",
    covers: ["RadioGroup", "RadioGroupItem"],
    element: (ref) => (
      <RadioGroup ref={asRef<HTMLDivElement>(ref)} aria-label="Plan" name="plan">
        <RadioGroupItem value="free" aria-label="Free" />
        <RadioGroupItem value="pro" aria-label="Pro" />
        <RadioGroupItem value="team" aria-label="Team" disabled />
      </RadioGroup>
    ),
  },
  {
    name: "RadioGroup with defaultValue",
    covers: ["RadioGroup", "RadioGroupItem"],
    element: (ref) => (
      <RadioGroup ref={asRef<HTMLDivElement>(ref)} aria-label="Plan" defaultValue="pro" orientation="horizontal">
        <RadioGroupItem value="free" aria-label="Free" />
        <RadioGroupItem value="pro" aria-label="Pro" />
      </RadioGroup>
    ),
  },
  {
    name: "Rating",
    covers: ["Rating"],
    element: (ref) => <Rating ref={asRef<HTMLDivElement>(ref)} defaultValue={3.5} allowHalf name="stars" />,
  },
  {
    name: "Rating readOnly",
    covers: ["Rating"],
    element: (ref) => <Rating ref={asRef<HTMLDivElement>(ref)} value={4} readOnly />,
  },
  {
    name: "ReactionButton",
    covers: ["ReactionButton"],
    element: (ref) => (
      <ReactionButton
        ref={asRef<HTMLDivElement>(ref)}
        count={12}
        reactions={[{ value: "love", emoji: "❤️", label: "Love" }]}
      />
    ),
  },
  {
    name: "ReadAlong",
    covers: ["ReadAlong"],
    element: (ref) => <ReadAlong ref={asRef<HTMLDivElement>(ref)} time={1} cues={[{ start: 0, end: 3, text: "Welcome to the show." }]} />,
  },
  {
    name: "ReadMore",
    covers: ["ReadMore"],
    element: (ref) => <ReadMore ref={asRef<HTMLDivElement>(ref)}>Sample</ReadMore>,
  },
  {
    name: "Reasoning",
    covers: ["Reasoning"],
    element: (ref) => <Reasoning ref={asRef<HTMLDivElement>(ref)} duration={3} defaultOpen>Sample</Reasoning>,
  },
  {
    name: "RecentSearches",
    covers: ["RecentSearches"],
    element: (ref) => <RecentSearches ref={asRef<HTMLDivElement>(ref)} defaultRecent={["shoes"]} />,
  },
  {
    name: "RecoveryCodes",
    covers: ["RecoveryCodes"],
    element: (ref) => <RecoveryCodes ref={asRef<HTMLDivElement>(ref)} codes={["a1b2-c3d4", "e5f6-g7h8"]} />,
  },
  {
    name: "RefreshIndicator",
    covers: ["RefreshIndicator"],
    element: (ref) => <RefreshIndicator ref={asRef<HTMLDivElement>(ref)} lastUpdated={0} onRefresh={() => undefined} />,
  },
  {
    name: "RelativeTime",
    covers: ["RelativeTime"],
    element: (ref) => <RelativeTime ref={asRef<HTMLTimeElement>(ref)} date="2026-01-01T10:00:00Z" now={Date.parse("2026-01-01T10:05:00Z")} />,
  },
  {
    name: "RenameDialog",
    covers: ["RenameDialog"],
    ref: false,
    element: (ref) => <RenameDialog ref={asRef<HTMLDivElement>(ref)} value="notes.txt" onSubmit={() => undefined} />,
  },
  {
    name: "ResendCode",
    covers: ["ResendCode"],
    element: (ref) => <ResendCode ref={asRef<HTMLDivElement>(ref)} onResend={() => undefined} />,
  },
  {
    name: "ResizablePanels",
    covers: ["ResizablePanels", "ResizablePanel", "ResizableHandle"],
    element: (ref) => (
      <ResizablePanels ref={asRef<HTMLDivElement>(ref)}>
        <ResizablePanel defaultSize={30}>Left</ResizablePanel>
        <ResizableHandle withGrip />
        <ResizablePanel>Right</ResizablePanel>
      </ResizablePanels>
    ),
  },
  {
    name: "RetroWindow",
    covers: ["RetroWindow"],
    element: (ref) => <RetroWindow ref={asRef<HTMLElement>(ref)} title="Sample">Sample</RetroWindow>,
  },
  {
    name: "RetryNotice",
    covers: ["RetryNotice"],
    element: (ref) => <RetryNotice ref={asRef<HTMLDivElement>(ref)} autoRetry={false} onRetry={() => undefined} />,
  },
  {
    name: "ReturnRequest",
    covers: ["ReturnRequest"],
    element: (ref) => <ReturnRequest ref={asRef<HTMLFormElement>(ref)} items={[{ id: "a", name: "Shirt", price: 20, quantity: 1 }]} reasons={["Too small"]} />,
  },
  {
    name: "ReviewSummary",
    covers: ["ReviewSummary"],
    element: (ref) => <ReviewSummary ref={asRef<HTMLDivElement>(ref)} counts={{ 5: 40, 4: 12, 3: 3, 2: 1, 1: 2 }} animate={false} />,
  },
  {
    name: "SegmentedControl",
    covers: ["SegmentedControl", "SegmentedControlItem"],
    element: (ref) => (
      <SegmentedControl ref={asRef<HTMLDivElement>(ref)} aria-label="View">
        <SegmentedControlItem value="list">List</SegmentedControlItem>
        <SegmentedControlItem value="grid">Grid</SegmentedControlItem>
      </SegmentedControl>
    ),
  },
  {
    name: "SegmentedControl with defaultValue",
    covers: ["SegmentedControl", "SegmentedControlItem"],
    element: (ref) => (
      <SegmentedControl ref={asRef<HTMLDivElement>(ref)} aria-label="View" defaultValue="grid" fullWidth>
        <SegmentedControlItem value="list">List</SegmentedControlItem>
        <SegmentedControlItem value="grid" icon={<span />}>
          Grid
        </SegmentedControlItem>
      </SegmentedControl>
    ),
  },
  {
    name: "Select",
    covers: ["Select", "SelectTrigger", "SelectContent", "SelectItem", "SelectGroup", "SelectLabel", "SelectSeparator"],
    element: (ref) => (
      <Select defaultValue="b">
        <SelectTrigger ref={asRef<HTMLButtonElement>(ref)} aria-label="Plan" />
        <SelectContent>
          <SelectGroup>
            <SelectLabel>Plans</SelectLabel>
            <SelectItem value="a">Starter</SelectItem>
            <SelectItem value="b">Pro</SelectItem>
          </SelectGroup>
          <SelectSeparator />
        </SelectContent>
      </Select>
    ),
  },
  {
    name: "SelectionToolbar",
    covers: ["SelectionToolbar"],
    element: (ref) => (
      <SelectionToolbar ref={asRef<HTMLDivElement>(ref)} actions={[{ id: "quote", label: "Quote", onSelect: () => {} }]}>
        Sample
      </SelectionToolbar>
    ),
  },
  {
    name: "Slider",
    covers: ["Slider"],
    element: (ref) => (
      <Slider ref={asRef<HTMLDivElement>(ref)} aria-label="Volume" defaultValue={40} name="volume" showValue="always" />
    ),
  },
  {
    name: "RangeSlider",
    covers: ["RangeSlider"],
    element: (ref) => (
      <RangeSlider
        ref={asRef<HTMLDivElement>(ref)}
        aria-label="Price"
        defaultValue={[20, 80]}
        name="price"
        marks={[0, { value: 50, label: "50" }, 100]}
      />
    ),
  },
  {
    name: "SlotPicker",
    covers: ["SlotPicker"],
    element: (ref) => (
      <SlotPicker ref={asRef<HTMLDivElement>(ref)} timeZone="UTC" slots={["2026-10-27T09:00:00Z", "2026-10-27T13:30:00Z", { start: "2026-10-28T10:00:00Z", available: false }]} />
    ),
  },
  {
    name: "SlugInput",
    covers: ["SlugInput"],
    element: (ref) => <SlugInput ref={asRef<HTMLDivElement>(ref)} source="Hello world" />,
  },
  {
    name: "SnoozePicker",
    covers: ["SnoozePicker"],
    element: (ref) => <SnoozePicker ref={asRef<HTMLDivElement>(ref)} now={new Date(2026, 10, 11, 10, 0)} />,
  },
  {
    name: "SocialPost",
    covers: ["SocialPost"],
    element: (ref) => <SocialPost ref={asRef<HTMLElement>(ref)} author={{ name: "Sample" }} text="Sample post" />,
  },
  {
    name: "SocialProof",
    covers: ["SocialProof"],
    element: (ref) => <SocialProof ref={asRef<HTMLDivElement>(ref)} people={[{ name: "Ana" }]} count={120} />,
  },
  {
    name: "SocialSignIn",
    covers: ["SocialSignIn"],
    element: (ref) => <SocialSignIn ref={asRef<HTMLDivElement>(ref)} providers={[{ id: "a", label: "Alpha" }]} />,
  },
  {
    name: "SortBuilder",
    covers: ["SortBuilder"],
    element: (ref) => <SortBuilder ref={asRef<HTMLDivElement>(ref)} columns={[{ id: "a", label: "Name" }, { id: "b", label: "Date", kind: "date" }]} defaultValue={[{ id: "a", desc: false }]} />,
  },
  {
    name: "SortableList",
    covers: ["SortableList", "SortableItem", "SortableHandle"],
    element: (ref) => (
      <SortableList ref={asRef<HTMLUListElement>(ref)} values={["a", "b"]} onValuesChange={() => {}} handle>
        {["a", "b"].map((v) => (
          <SortableItem key={v} value={v}>
            <SortableHandle />
            {v}
          </SortableItem>
        ))}
      </SortableList>
    ),
  },
  {
    name: "SpeedDial",
    covers: ["SpeedDial"],
    element: (ref) => <SpeedDial ref={asRef<HTMLDivElement>(ref)} actions={[{ id: "note", label: "New note", icon: <span>N</span> }]} />,
  },
  {
    name: "Switch",
    covers: ["Switch"],
    element: (ref) => <Switch ref={asRef<HTMLButtonElement>(ref)} aria-label="Wi-Fi" defaultChecked name="wifi" />,
  },
  {
    name: "Table",
    covers: ["Table", "TableHeader", "TableBody", "TableFooter", "TableRow", "TableHead", "TableCell", "TableCaption"],
    element: (ref) => (
      <Table ref={asRef<HTMLTableElement>(ref)}>
        <TableCaption>Caption</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead sortable sortDirection="asc">Name</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow>
            <TableCell>Ada</TableCell>
          </TableRow>
        </TableBody>
        <TableFooter>
          <TableRow>
            <TableCell>1</TableCell>
          </TableRow>
        </TableFooter>
      </Table>
    ),
  },
  {
    name: "TableOfContents",
    covers: ["TableOfContents"],
    element: (ref) => <TableOfContents ref={asRef<HTMLElement>(ref)} items={[{ id: "intro", label: "Intro" }]} />,
  },
  {
    name: "Textarea",
    covers: ["Textarea"],
    element: (ref) => (
      <Textarea ref={asRef<HTMLTextAreaElement>(ref)} aria-label="Bio" autoResize showCount maxLength={120} />
    ),
  },
  {
    name: "ThemeSwitcher",
    covers: ["ThemeSwitcher"],
    element: (ref) => <ThemeSwitcher ref={asRef<HTMLDivElement>(ref)} storageKey={null} target={null} />,
  },
  // text
  {
    name: "CircularText",
    covers: ["CircularText"],
    element: (ref) => <CircularText ref={asRef<HTMLSpanElement>(ref)} text="Sample ring" />,
  },
  {
    name: "DotMatrixText",
    covers: ["DotMatrixText"],
    element: (ref) => <DotMatrixText ref={asRef<HTMLElement>(ref)}>Sample</DotMatrixText>,
  },
  {
    name: "EchoText",
    covers: ["EchoText"],
    element: (ref) => <EchoText ref={asRef<HTMLElement>(ref)}>Sample</EchoText>,
  },
  {
    name: "ExtrudeText",
    covers: ["ExtrudeText"],
    element: (ref) => <ExtrudeText ref={asRef<HTMLElement>(ref)}>Sample</ExtrudeText>,
  },
  {
    name: "FallingText",
    covers: ["FallingText"],
    element: (ref) => <FallingText ref={asRef<HTMLElement>(ref)}>Sample</FallingText>,
  },
  {
    name: "FancyUnderline",
    covers: ["FancyUnderline"],
    element: (ref) => <FancyUnderline ref={asRef<HTMLElement>(ref)} href="#sample">Sample</FancyUnderline>,
  },
  {
    name: "FillText",
    covers: ["FillText"],
    element: (ref) => <FillText ref={asRef<HTMLElement>(ref)} value={40}>Sample</FillText>,
  },
  {
    name: "FlipCounter",
    covers: ["FlipCounter"],
    element: (ref) => <FlipCounter ref={asRef<HTMLSpanElement>(ref)} value="12:45" />,
  },
  {
    name: "FuzzyText",
    covers: ["FuzzyText"],
    element: (ref) => <FuzzyText ref={asRef<HTMLElement>(ref)}>Sample</FuzzyText>,
  },
  {
    name: "GlitchText",
    covers: ["GlitchText"],
    element: (ref) => <GlitchText ref={asRef<HTMLElement>(ref)}>Sample</GlitchText>,
  },
  {
    name: "GradientText",
    covers: ["GradientText"],
    element: (ref) => (
      <GradientText ref={asRef<HTMLElement>(ref)} as="h2" angle={45}>
        Gradient
      </GradientText>
    ),
  },
  {
    name: "HandAnnotation",
    covers: ["HandAnnotation"],
    element: (ref) => <HandAnnotation ref={asRef<HTMLElement>(ref)}>Sample</HandAnnotation>,
  },
  {
    name: "Highlighter",
    covers: ["Highlighter"],
    element: (ref) => <Highlighter ref={asRef<HTMLElement>(ref)}>important</Highlighter>,
  },
  {
    name: "Highlighter box",
    covers: ["Highlighter"],
    element: (ref) => (
      <Highlighter ref={asRef<HTMLElement>(ref)} variant="box" trigger="mount">
        boxed
      </Highlighter>
    ),
  },
  {
    name: "InkWriteText",
    covers: ["InkWriteText"],
    element: (ref) => <InkWriteText ref={asRef<HTMLElement>(ref)}>Sample</InkWriteText>,
  },
  {
    name: "JellyText",
    covers: ["JellyText"],
    element: (ref) => <JellyText ref={asRef<HTMLElement>(ref)}>Sample</JellyText>,
  },
  {
    name: "LetterSwap",
    covers: ["LetterSwap"],
    element: (ref) => <LetterSwap ref={asRef<HTMLElement>(ref)}>Sample</LetterSwap>,
  },
  {
    name: "MorphingText",
    covers: ["MorphingText"],
    element: (ref) => <MorphingText ref={asRef<HTMLElement>(ref)} words={["Sample", "Words"]} />,
  },
  {
    name: "NeonText",
    covers: ["NeonText"],
    element: (ref) => <NeonText ref={asRef<HTMLElement>(ref)}>Open late</NeonText>,
  },
  {
    name: "NumberTicker",
    covers: ["NumberTicker"],
    element: (ref) => <NumberTicker ref={asRef<HTMLElement>(ref)} value={1234.5} decimals={1} />,
  },
  {
    name: "OutlineText",
    covers: ["OutlineText"],
    element: (ref) => <OutlineText ref={asRef<HTMLElement>(ref)}>Sample</OutlineText>,
  },
  {
    name: "RansomText",
    covers: ["RansomText"],
    element: (ref) => <RansomText ref={asRef<HTMLElement>(ref)}>Sample</RansomText>,
  },
  {
    name: "RollingNumber",
    covers: ["RollingNumber"],
    element: (ref) => <RollingNumber ref={asRef<HTMLSpanElement>(ref)} value={1234.5} />,
  },
  {
    name: "ScrambleText",
    covers: ["ScrambleText"],
    element: (ref) => <ScrambleText ref={asRef<HTMLElement>(ref)} text="Hello world" trigger="hover" />,
  },
  {
    name: "ScrollTextReveal",
    covers: ["ScrollTextReveal"],
    element: (ref) => <ScrollTextReveal ref={asRef<HTMLElement>(ref)}>Sample</ScrollTextReveal>,
  },
  {
    name: "ScrollVelocityText",
    covers: ["ScrollVelocityText"],
    element: (ref) => <ScrollVelocityText ref={asRef<HTMLDivElement>(ref)} rows={["Sample row"]} />,
  },
  {
    name: "SlicedText",
    covers: ["SlicedText"],
    element: (ref) => <SlicedText ref={asRef<HTMLElement>(ref)}>Sample</SlicedText>,
  },
  {
    name: "SparklesText",
    covers: ["SparklesText"],
    element: (ref) => <SparklesText ref={asRef<HTMLElement>(ref)}>Sample</SparklesText>,
  },
  {
    name: "SplitText",
    covers: ["SplitText"],
    element: (ref) => <SplitText ref={asRef<HTMLElement>(ref)}>Sample</SplitText>,
  },
  {
    name: "SpoilerText",
    covers: ["SpoilerText"],
    element: (ref) => <SpoilerText ref={asRef<HTMLElement>(ref)}>Sample</SpoilerText>,
  },
  {
    name: "StretchText",
    covers: ["StretchText"],
    element: (ref) => <StretchText ref={asRef<HTMLElement>(ref)}>Sample</StretchText>,
  },
  {
    name: "StrikeSwap",
    covers: ["StrikeSwap"],
    element: (ref) => <StrikeSwap ref={asRef<HTMLElement>(ref)} from="$99" to="$49" />,
  },
  {
    name: "Terminal",
    covers: ["Terminal"],
    element: (ref) => (
      <Terminal ref={asRef<HTMLDivElement>(ref)} title="Sample" trigger="mount">
        <TerminalLine type="command">npm test</TerminalLine>
        <TerminalLine tone="success">ok</TerminalLine>
      </Terminal>
    ),
  },
  {
    name: "TextMask",
    covers: ["TextMask"],
    element: (ref) => <TextMask ref={asRef<HTMLElement>(ref)}>Sample</TextMask>,
  },
  {
    name: "TextPath",
    covers: ["TextPath"],
    element: (ref) => <TextPath ref={asRef<HTMLDivElement>(ref)}>Sample</TextPath>,
  },
  {
    name: "TextReveal",
    covers: ["TextReveal"],
    element: (ref) => (
      <TextReveal ref={asRef<HTMLElement>(ref)} split="char">
        Reveal me
      </TextReveal>
    ),
  },
  {
    name: "TextShimmer",
    covers: ["TextShimmer"],
    element: (ref) => <TextShimmer ref={asRef<HTMLElement>(ref)}>Generating</TextShimmer>,
  },
  {
    name: "TrueFocus",
    covers: ["TrueFocus"],
    element: (ref) => <TrueFocus ref={asRef<HTMLElement>(ref)}>Sample</TrueFocus>,
  },
  {
    name: "TypeSpecimen",
    covers: ["TypeSpecimen"],
    element: (ref) => <TypeSpecimen ref={asRef<HTMLElement>(ref)} name="Sample" />,
  },
  {
    name: "TypingText",
    covers: ["TypingText"],
    element: (ref) => <TypingText ref={asRef<HTMLElement>(ref)} text={["Hello", "World"]} cursor="block" />,
  },
  {
    name: "VariableProximity",
    covers: ["VariableProximity"],
    element: (ref) => <VariableProximity ref={asRef<HTMLElement>(ref)}>Sample</VariableProximity>,
  },
  {
    name: "WavyText",
    covers: ["WavyText"],
    element: (ref) => <WavyText ref={asRef<HTMLElement>(ref)}>Sample</WavyText>,
  },
  {
    name: "WordRotate",
    covers: ["WordRotate"],
    element: (ref) => <WordRotate ref={asRef<HTMLElement>(ref)} words={["fast", "small"]} variant="flip" />,
  },
  // effects
  {
    name: "AmbientGlow",
    covers: ["AmbientGlow"],
    element: (ref) => (
      <AmbientGlow ref={asRef<HTMLDivElement>(ref)}>
        <img src="/cover.jpg" alt="Cover" />
      </AmbientGlow>
    ),
  },
  {
    name: "AnimatedBeam",
    covers: ["AnimatedBeam"],
    ref: false,
    element: (ref) => <BeamFixture beamRef={asRef<SVGSVGElement>(ref)} />,
  },
  {
    name: "AnimatedList",
    covers: ["AnimatedList"],
    element: (ref) => (
      <AnimatedList ref={asRef<HTMLDivElement>(ref)} label="Activity">
        <div key="a">First</div>
        <div key="b">Second</div>
      </AnimatedList>
    ),
  },
  {
    name: "ApprovalStamp",
    covers: ["ApprovalStamp"],
    element: (ref) => <ApprovalStamp ref={asRef<HTMLDivElement>(ref)}>Sample</ApprovalStamp>,
  },
  {
    name: "AsciiImage",
    covers: ["AsciiImage"],
    element: (ref) => <AsciiImage ref={asRef<HTMLDivElement>(ref)} alt="Glowing orb" />,
  },
  {
    name: "BookCover",
    covers: ["BookCover"],
    element: (ref) => <BookCover ref={asRef<HTMLElement>(ref)} title="Sample" />,
  },
  {
    name: "BorderBeam",
    covers: ["BorderBeam"],
    element: (ref) => (
      <div className="relative rounded-xl">
        <BorderBeam ref={asRef<HTMLDivElement>(ref)} reverse />
      </div>
    ),
  },
  {
    name: "CardSpread",
    covers: ["CardSpread"],
    element: (ref) => <CardSpread ref={asRef<HTMLUListElement>(ref)} items={[{ title: "One" }, { title: "Two" }]} />,
  },
  {
    name: "ChromaGrid",
    covers: ["ChromaGrid"],
    element: (ref) => <ChromaGrid ref={asRef<HTMLDivElement>(ref)} items={[{ title: "One" }, { title: "Two" }]} />,
  },
  {
    name: "ClickSpark",
    covers: ["ClickSpark"],
    element: (ref) => <ClickSpark ref={asRef<HTMLDivElement>(ref)}>Sample</ClickSpark>,
  },
  {
    name: "CommentPins",
    covers: ["CommentPins"],
    element: (ref) => <CommentPins ref={asRef<HTMLDivElement>(ref)}>Sample</CommentPins>,
  },
  {
    name: "Confetti",
    covers: ["Confetti"],
    element: (ref) => <Confetti ref={asRef<HTMLDivElement>(ref)}>Sample</Confetti>,
  },
  {
    name: "CoverFlow",
    covers: ["CoverFlow"],
    element: (ref) => <CoverFlow ref={asRef<HTMLDivElement>(ref)} items={[{ title: "One" }, { title: "Two" }]} />,
  },
  {
    name: "Crosshair",
    covers: ["Crosshair"],
    element: (ref) => <Crosshair ref={asRef<HTMLDivElement>(ref)}>Sample</Crosshair>,
  },
  {
    name: "CrtScreen",
    covers: ["CrtScreen"],
    element: (ref) => <CrtScreen ref={asRef<HTMLDivElement>(ref)}>Sample</CrtScreen>,
  },
  {
    name: "CubeCarousel",
    covers: ["CubeCarousel"],
    element: (ref) => (
      <CubeCarousel ref={asRef<HTMLDivElement>(ref)}>
        <p>One</p>
        <p>Two</p>
      </CubeCarousel>
    ),
  },
  {
    name: "CursorLabel",
    covers: ["CursorLabel"],
    element: (ref) => <CursorLabel ref={asRef<HTMLDivElement>(ref)}>Sample</CursorLabel>,
  },
  {
    name: "CursorTrail",
    covers: ["CursorTrail"],
    element: (ref) => <CursorTrail ref={asRef<HTMLDivElement>(ref)}>Sample</CursorTrail>,
  },
  {
    name: "CurtainReveal",
    covers: ["CurtainReveal"],
    element: (ref) => <CurtainReveal ref={asRef<HTMLDivElement>(ref)}>Sample</CurtainReveal>,
  },
  {
    name: "DirectionAwareCard",
    covers: ["DirectionAwareCard"],
    element: (ref) => (
      <DirectionAwareCard ref={asRef<HTMLDivElement>(ref)} overlay="Details">
        Sample
      </DirectionAwareCard>
    ),
  },
  {
    name: "DotGlobe",
    covers: ["DotGlobe"],
    element: (ref) => (
      <DotGlobe
        ref={asRef<HTMLDivElement>(ref)}
        label="Offices"
        markers={[{ lat: 51.5, lon: -0.1, label: "London" }]}
        arcs={[{ from: { lat: 51.5, lon: -0.1 }, to: { lat: 40.7, lon: -74 } }]}
      />
    ),
  },
  {
    name: "ElasticDivider",
    covers: ["ElasticDivider"],
    element: (ref) => <ElasticDivider ref={asRef<HTMLDivElement>(ref)} />,
  },
  {
    name: "ElectricBorder",
    covers: ["ElectricBorder"],
    element: (ref) => <ElectricBorder ref={asRef<HTMLDivElement>(ref)}>Sample</ElectricBorder>,
  },
  {
    name: "EnvelopeReveal",
    covers: ["EnvelopeReveal"],
    element: (ref) => <EnvelopeReveal ref={asRef<HTMLDivElement>(ref)}>Sample</EnvelopeReveal>,
  },
  {
    name: "ExpandingCards",
    covers: ["ExpandingCards"],
    element: (ref) => (
      <ExpandingCards ref={asRef<HTMLDivElement>(ref)} items={[{ title: "One", content: "First" }, { title: "Two" }]} />
    ),
  },
  {
    name: "ExplodedLayers",
    covers: ["ExplodedLayers"],
    element: (ref) => <ExplodedLayers ref={asRef<HTMLDivElement>(ref)} layers={[{ id: "a", label: "Base", content: <span>Base</span> }]} />,
  },
  {
    name: "FlipCard",
    covers: ["FlipCard"],
    element: (ref) => <FlipCard ref={asRef<HTMLDivElement>(ref)}>Sample</FlipCard>,
  },
  {
    name: "Flipbook",
    covers: ["Flipbook"],
    element: (ref) => <Flipbook ref={asRef<HTMLDivElement>(ref)} pages={["One", "Two", "Three"]} />,
  },
  {
    name: "FloatingReactions",
    covers: ["FloatingReactions"],
    element: (ref) => <FloatingReactions ref={asRef<HTMLDivElement>(ref)} reactions={[{ id: "a", emoji: "A", label: "Sample" }]} />,
  },
  {
    name: "FlowingMenu",
    covers: ["FlowingMenu"],
    element: (ref) => <FlowingMenu ref={asRef<HTMLElement>(ref)} items={[{ label: "One", href: "#one" }]} />,
  },
  {
    name: "FlyToCart",
    covers: ["FlyToCart", "FlyTarget"],
    element: (ref) => (
      <FlyToCart ref={asRef<HTMLDivElement>(ref)}>
        <FlyTarget count={1}>Sample</FlyTarget>
      </FlyToCart>
    ),
  },
  {
    name: "FocusCards",
    covers: ["FocusCards"],
    element: (ref) => <FocusCards ref={asRef<HTMLUListElement>(ref)} items={[{ title: "Sample" }]} />,
  },
  {
    name: "FolderPreview",
    covers: ["FolderPreview"],
    element: (ref) => <FolderPreview ref={asRef<HTMLButtonElement>(ref)} label="Brand assets" meta="12 files" items={["Logo.svg"]} />,
  },
  {
    name: "GlareHover",
    covers: ["GlareHover"],
    element: (ref) => <GlareHover ref={asRef<HTMLDivElement>(ref)}>Sample</GlareHover>,
  },
  {
    name: "GlassIcons",
    covers: ["GlassIcons"],
    element: (ref) => <GlassIcons ref={asRef<HTMLUListElement>(ref)} items={[{ icon: "A", label: "One" }]} />,
  },
  {
    name: "GooeyButton",
    covers: ["GooeyButton"],
    element: (ref) => <GooeyButton ref={asRef<HTMLButtonElement>(ref)}>Sample</GooeyButton>,
  },
  {
    name: "GradualBlur",
    covers: ["GradualBlur"],
    element: (ref) => <GradualBlur ref={asRef<HTMLDivElement>(ref)} />,
  },
  {
    name: "HoloCard",
    covers: ["HoloCard"],
    element: (ref) => <HoloCard ref={asRef<HTMLDivElement>(ref)}>Sample</HoloCard>,
  },
  {
    name: "HorizontalScroll",
    covers: ["HorizontalScroll"],
    element: (ref) => (
      <HorizontalScroll ref={asRef<HTMLDivElement>(ref)}>
        <div>Panel one</div>
        <div>Panel two</div>
      </HorizontalScroll>
    ),
  },
  {
    name: "HoverRevealList",
    covers: ["HoverRevealList"],
    element: (ref) => <HoverRevealList ref={asRef<HTMLDivElement>(ref)} items={[{ title: "Sample", image: "data:image/gif;base64,R0lGODlhAQABAAAAACw=" }]} />,
  },
  {
    name: "ImageHotspots",
    covers: ["ImageHotspots"],
    element: (ref) => (
      <ImageHotspots ref={asRef<HTMLDivElement>(ref)} src="data:image/gif;base64,R0lGODlhAQABAAAAACw=" alt="Sample room" spots={[{ id: "lamp", x: 30, y: 40, title: "Lamp" }]} />
    ),
  },
  {
    name: "ImageTrail",
    covers: ["ImageTrail"],
    element: (ref) => (
      <ImageTrail ref={asRef<HTMLDivElement>(ref)} images={["data:image/gif;base64,R0lGODlhAQABAAAAACw="]}>
        Sample
      </ImageTrail>
    ),
  },
  {
    name: "InstantPhoto",
    covers: ["InstantPhoto"],
    element: (ref) => <InstantPhoto ref={asRef<HTMLDivElement>(ref)} alt="Sample" caption="Sample" />,
  },
  {
    name: "LanyardBadge",
    covers: ["LanyardBadge"],
    element: (ref) => <LanyardBadge ref={asRef<HTMLDivElement>(ref)}>Sample</LanyardBadge>,
  },
  {
    name: "Lens",
    covers: ["Lens"],
    element: (ref) => <Lens ref={asRef<HTMLDivElement>(ref)}>Sample</Lens>,
  },
  {
    name: "LiquidGlass",
    covers: ["LiquidGlass"],
    element: (ref) => <LiquidGlass ref={asRef<HTMLDivElement>(ref)}>Sample</LiquidGlass>,
  },
  {
    name: "LogoSwap",
    covers: ["LogoSwap"],
    element: (ref) => <LogoSwap ref={asRef<HTMLDivElement>(ref)} logos={[{ name: "Acme" }]} />,
  },
  {
    name: "Magnetic",
    covers: ["Magnetic"],
    element: (ref) => (
      <Magnetic ref={asRef<HTMLSpanElement>(ref)}>
        <button type="button">Pull</button>
      </Magnetic>
    ),
  },
  {
    name: "Marquee",
    covers: ["Marquee"],
    element: (ref) => (
      <Marquee ref={asRef<HTMLDivElement>(ref)} repeat={2} direction="up">
        <span>One</span>
        <a href="#two">Two</a>
      </Marquee>
    ),
  },
  {
    name: "OrbitingCircles",
    covers: ["OrbitingCircles"],
    element: (ref) => (
      <OrbitingCircles ref={asRef<HTMLDivElement>(ref)} radius={60} reverse>
        <span>A</span>
        <span>B</span>
      </OrbitingCircles>
    ),
  },
  {
    name: "PageTransition",
    covers: ["PageTransition"],
    element: (ref) => <PageTransition ref={asRef<HTMLDivElement>(ref)} routeKey="/">Sample</PageTransition>,
  },
  {
    name: "PaperFold",
    covers: ["PaperFold"],
    element: (ref) => <PaperFold ref={asRef<HTMLDivElement>(ref)}>Sample</PaperFold>,
  },
  {
    name: "Parallax",
    covers: ["Parallax", "ParallaxLayer"],
    element: (ref) => (
      <Parallax ref={asRef<HTMLDivElement>(ref)}>
        <ParallaxLayer speed={0.3}>Sample</ParallaxLayer>
      </Parallax>
    ),
  },
  {
    name: "PathDraw",
    covers: ["PathDraw"],
    element: (ref) => (
      <PathDraw ref={asRef<HTMLDivElement>(ref)}>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M4 12h16" stroke="currentColor" />
        </svg>
      </PathDraw>
    ),
  },
  {
    name: "PerspectiveWall",
    covers: ["PerspectiveWall"],
    element: (ref) => <PerspectiveWall ref={asRef<HTMLDivElement>(ref)} items={["Sample"]} />,
  },
  {
    name: "PhotoPile",
    covers: ["PhotoPile"],
    element: (ref) => <PhotoPile ref={asRef<HTMLDivElement>(ref)} photos={[{ src: "a.png", alt: "One" }]} />,
  },
  {
    name: "PixelReveal",
    covers: ["PixelReveal"],
    element: (ref) => <PixelReveal ref={asRef<HTMLDivElement>(ref)}>Sample</PixelReveal>,
  },
  {
    name: "PixelTrail",
    covers: ["PixelTrail"],
    element: (ref) => <PixelTrail ref={asRef<HTMLDivElement>(ref)}>Sample</PixelTrail>,
  },
  {
    name: "PresenceCursors",
    covers: ["PresenceCursors"],
    element: (ref) => (
      <PresenceCursors ref={asRef<HTMLDivElement>(ref)} users={[{ id: "a", name: "Avery", x: 0.4, y: 0.5 }]}>
        Sample
      </PresenceCursors>
    ),
  },
  {
    name: "ProximityGlow",
    covers: ["ProximityGlow"],
    element: (ref) => <ProximityGlow ref={asRef<HTMLDivElement>(ref)}>Sample</ProximityGlow>,
  },
  {
    name: "ReadingRail",
    covers: ["ReadingRail"],
    element: (ref) => (
      <ReadingRail ref={asRef<HTMLDivElement>(ref)} sections={[{ id: "fixture-intro", label: "Intro" }]}>
        <h2 id="fixture-intro">Intro</h2>
      </ReadingRail>
    ),
  },
  {
    name: "ReceiptPrinter",
    covers: ["ReceiptPrinter"],
    element: (ref) => <ReceiptPrinter ref={asRef<HTMLDivElement>(ref)}>Sample</ReceiptPrinter>,
  },
  {
    name: "Reveal",
    covers: ["Reveal"],
    element: (ref) => (
      <Reveal ref={asRef<HTMLElement>(ref)} preset="blur" as="section">
        Content
      </Reveal>
    ),
  },
  {
    name: "RingCarousel",
    covers: ["RingCarousel"],
    element: (ref) => <RingCarousel ref={asRef<HTMLDivElement>(ref)} items={[{ title: "A" }, { title: "B" }, { title: "C" }]} />,
  },
  {
    name: "ScratchReveal",
    covers: ["ScratchReveal"],
    element: (ref) => <ScratchReveal ref={asRef<HTMLDivElement>(ref)}>Sample</ScratchReveal>,
  },
  {
    name: "ScrollProgress",
    covers: ["ScrollProgress"],
    element: (ref) => <ScrollProgress ref={asRef<HTMLDivElement>(ref)} position="bottom" fixed={false} />,
  },
  {
    name: "ScrollStack",
    covers: ["ScrollStack", "ScrollStackItem"],
    element: (ref) => (
      <ScrollStack ref={asRef<HTMLDivElement>(ref)}>
        <ScrollStackItem>One</ScrollStackItem>
        <ScrollStackItem>Two</ScrollStackItem>
      </ScrollStack>
    ),
  },
  {
    name: "SelectionFrame",
    covers: ["SelectionFrame"],
    element: (ref) => <SelectionFrame ref={asRef<HTMLDivElement>(ref)}>Sample</SelectionFrame>,
  },
  {
    name: "ShineBorder",
    covers: ["ShineBorder"],
    element: (ref) => (
      <div className="relative rounded-xl">
        <ShineBorder ref={asRef<HTMLDivElement>(ref)} borderWidth={2} />
      </div>
    ),
  },
  {
    name: "ShuffleGrid",
    covers: ["ShuffleGrid"],
    element: (ref) => <ShuffleGrid ref={asRef<HTMLDivElement>(ref)}>
        <span>A</span>
        <span>B</span>
      </ShuffleGrid>,
  },
  {
    name: "SmoothCursor",
    covers: ["SmoothCursor"],
    // Inactive in jsdom (no fine pointer): renders null, so the ref stays null (design 7.3 #52).
    element: (ref) => (
      <div>
        <SmoothCursor ref={asRef<HTMLDivElement>(ref)} />
      </div>
    ),
    ref: false,
  },
  {
    name: "SpotlightCard",
    covers: ["SpotlightCard"],
    element: (ref) => <SpotlightCard ref={asRef<HTMLDivElement>(ref)}>Card</SpotlightCard>,
  },
  {
    name: "Stagger",
    covers: ["Stagger", "StaggerItem"],
    element: (ref) => (
      <Stagger ref={asRef<HTMLElement>(ref)} preset="scale">
        <StaggerItem>a</StaggerItem>
        <StaggerItem as="article" preset="fade-left">
          b
        </StaggerItem>
      </Stagger>
    ),
  },
  {
    name: "Stagger as list",
    covers: ["Stagger", "StaggerItem"],
    element: (ref) => (
      <Stagger ref={asRef<HTMLElement>(ref)} as="ul">
        <StaggerItem as="li">a</StaggerItem>
      </Stagger>
    ),
  },
  {
    name: "StickerPeel",
    covers: ["StickerPeel"],
    element: (ref) => <StickerPeel ref={asRef<HTMLDivElement>(ref)}>Sample</StickerPeel>,
  },
  {
    name: "StickyReveal",
    covers: ["StickyReveal"],
    element: (ref) => (
      <StickyReveal ref={asRef<HTMLDivElement>(ref)} items={[{ title: "One", body: "First", media: <span>Media</span> }]} />
    ),
  },
  {
    name: "SuccessCheck",
    covers: ["SuccessCheck"],
    element: (ref) => <SuccessCheck ref={asRef<HTMLDivElement>(ref)} title="Sample" />,
  },
  {
    name: "TargetCursor",
    covers: ["TargetCursor"],
    element: (ref) => <TargetCursor ref={asRef<HTMLDivElement>(ref)}>Sample</TargetCursor>,
  },
  {
    name: "TestimonialStack",
    covers: ["TestimonialStack"],
    element: (ref) => <TestimonialStack ref={asRef<HTMLElement>(ref)} items={[{ quote: "Great", name: "Ana Diaz" }]} />,
  },
  {
    name: "TiltCard",
    covers: ["TiltCard"],
    element: (ref) => <TiltCard ref={asRef<HTMLDivElement>(ref)}>Tilt</TiltCard>,
  },
  {
    name: "TiltMarquee",
    covers: ["TiltMarquee"],
    element: (ref) => <TiltMarquee ref={asRef<HTMLDivElement>(ref)} rows={[["One", "Two"]]} />,
  },
  {
    name: "VinylPlayer",
    covers: ["VinylPlayer"],
    element: (ref) => <VinylPlayer ref={asRef<HTMLDivElement>(ref)} title="Sample" artist="Band" duration={180} />,
  },
  {
    name: "VoiceOrb",
    covers: ["VoiceOrb"],
    element: (ref) => <VoiceOrb ref={asRef<HTMLDivElement>(ref)} />,
  },
  {
    name: "ZoomParallax",
    covers: ["ZoomParallax"],
    element: (ref) => (
      <ZoomParallax ref={asRef<HTMLDivElement>(ref)} images={[{ src: "data:image/gif;base64,R0lGODlhAQABAAAAACw=", alt: "Pixel" }]} />
    ),
  },
  // backgrounds
  {
    name: "AuroraBackground",
    covers: ["AuroraBackground"],
    element: (ref) => <AuroraBackground ref={asRef<HTMLDivElement>(ref)} intensity="vivid" />,
  },
  {
    name: "Beams",
    covers: ["Beams"],
    element: (ref) => <Beams ref={asRef<HTMLDivElement>(ref)} />,
  },
  {
    name: "Bokeh",
    covers: ["Bokeh"],
    element: (ref) => <Bokeh ref={asRef<HTMLDivElement>(ref)} />,
  },
  {
    name: "CandyStripes",
    covers: ["CandyStripes"],
    element: (ref) => <CandyStripes ref={asRef<HTMLDivElement>(ref)} />,
  },
  {
    name: "CloudDrift",
    covers: ["CloudDrift"],
    element: (ref) => <CloudDrift ref={asRef<HTMLDivElement>(ref)} />,
  },
  {
    name: "DitherBackground",
    covers: ["DitherBackground"],
    element: (ref) => <DitherBackground ref={asRef<HTMLDivElement>(ref)} />,
  },
  {
    name: "DotField",
    covers: ["DotField"],
    element: (ref) => <DotField ref={asRef<HTMLDivElement>(ref)} />,
  },
  {
    name: "DotPattern",
    covers: ["DotPattern"],
    element: (ref) => <DotPattern ref={asRef<SVGSVGElement>(ref)} mask="fade-x" />,
  },
  {
    name: "FlickeringGrid",
    covers: ["FlickeringGrid"],
    element: (ref) => <FlickeringGrid ref={asRef<HTMLDivElement>(ref)} />,
  },
  {
    name: "FlowField",
    covers: ["FlowField"],
    element: (ref) => <FlowField ref={asRef<HTMLDivElement>(ref)} />,
  },
  {
    name: "FlutedGlass",
    covers: ["FlutedGlass"],
    element: (ref) => <FlutedGlass ref={asRef<HTMLDivElement>(ref)} />,
  },
  {
    name: "GinghamPattern",
    covers: ["GinghamPattern"],
    element: (ref) => <GinghamPattern ref={asRef<HTMLDivElement>(ref)} />,
  },
  {
    name: "GradientBlinds",
    covers: ["GradientBlinds"],
    element: (ref) => <GradientBlinds ref={asRef<HTMLDivElement>(ref)} />,
  },
  {
    name: "GradientMesh",
    covers: ["GradientMesh"],
    element: (ref) => <GradientMesh ref={asRef<HTMLDivElement>(ref)} />,
  },
  {
    name: "GridPattern",
    covers: ["GridPattern"],
    element: (ref) => (
      <GridPattern
        ref={asRef<SVGSVGElement>(ref)}
        squares={[
          [1, 1],
          [2, 3],
        ]}
        strokeDasharray="4 2"
      />
    ),
  },
  {
    name: "Halftone",
    covers: ["Halftone"],
    element: (ref) => <Halftone ref={asRef<HTMLDivElement>(ref)} />,
  },
  {
    name: "HexGrid",
    covers: ["HexGrid"],
    element: (ref) => <HexGrid ref={asRef<HTMLDivElement>(ref)} />,
  },
  {
    name: "IsometricGrid",
    covers: ["IsometricGrid"],
    element: (ref) => <IsometricGrid ref={asRef<HTMLDivElement>(ref)} />,
  },
  {
    name: "LavaLamp",
    covers: ["LavaLamp"],
    element: (ref) => <LavaLamp ref={asRef<HTMLDivElement>(ref)} />,
  },
  {
    name: "LetterGlitch",
    covers: ["LetterGlitch"],
    element: (ref) => <LetterGlitch ref={asRef<HTMLDivElement>(ref)} />,
  },
  {
    name: "LightRays",
    covers: ["LightRays"],
    element: (ref) => <LightRays ref={asRef<HTMLDivElement>(ref)} />,
  },
  {
    name: "MagnetLines",
    covers: ["MagnetLines"],
    element: (ref) => <MagnetLines ref={asRef<HTMLDivElement>(ref)} />,
  },
  {
    name: "MatrixRain",
    covers: ["MatrixRain"],
    element: (ref) => <MatrixRain ref={asRef<HTMLDivElement>(ref)} />,
  },
  {
    name: "MemphisPattern",
    covers: ["MemphisPattern"],
    element: (ref) => <MemphisPattern ref={asRef<HTMLDivElement>(ref)} />,
  },
  {
    name: "Meteors",
    covers: ["Meteors"],
    element: (ref) => <Meteors ref={asRef<HTMLDivElement>(ref)} count={5} />,
  },
  {
    name: "NoiseOverlay",
    covers: ["NoiseOverlay"],
    element: (ref) => <NoiseOverlay ref={asRef<HTMLDivElement>(ref)} />,
  },
  {
    name: "Particles",
    covers: ["Particles"],
    element: (ref) => <Particles ref={asRef<HTMLDivElement>(ref)} quantity={10} />,
  },
  {
    name: "PlasmaBackground",
    covers: ["PlasmaBackground"],
    element: (ref) => <PlasmaBackground ref={asRef<HTMLDivElement>(ref)} />,
  },
  {
    name: "RetroGrid",
    covers: ["RetroGrid"],
    element: (ref) => <RetroGrid ref={asRef<HTMLDivElement>(ref)} />,
  },
  {
    name: "RetroSunburst",
    covers: ["RetroSunburst"],
    element: (ref) => <RetroSunburst ref={asRef<HTMLDivElement>(ref)} />,
  },
  {
    name: "Ripple",
    covers: ["Ripple"],
    element: (ref) => <Ripple ref={asRef<HTMLDivElement>(ref)} count={3} />,
  },
  {
    name: "ShapeDivider",
    covers: ["ShapeDivider"],
    element: (ref) => <ShapeDivider ref={asRef<HTMLDivElement>(ref)} />,
  },
  {
    name: "SilkThreads",
    covers: ["SilkThreads"],
    element: (ref) => <SilkThreads ref={asRef<HTMLDivElement>(ref)} />,
  },
  {
    name: "Starfield",
    covers: ["Starfield"],
    element: (ref) => <Starfield ref={asRef<HTMLDivElement>(ref)} />,
  },
  {
    name: "TerrazzoPattern",
    covers: ["TerrazzoPattern"],
    element: (ref) => <TerrazzoPattern ref={asRef<HTMLDivElement>(ref)} />,
  },
  {
    name: "Topography",
    covers: ["Topography"],
    element: (ref) => <Topography ref={asRef<HTMLDivElement>(ref)} />,
  },
  {
    name: "Waves",
    covers: ["Waves"],
    element: (ref) => <Waves ref={asRef<HTMLDivElement>(ref)} />,
  },
  {
    name: "ActivityRings",
    covers: ["ActivityRings"],
    element: (ref) => <ActivityRings ref={asRef<HTMLDivElement>(ref)} rings={[{ label: "Move", value: 3, max: 5 }]} />,
  },
  {
    name: "AreaChart",
    covers: ["AreaChart"],
    element: (ref) => <AreaChart ref={asRef<HTMLElement>(ref)} data={CHART_ROWS} x="m" series={[{ id: "a", y: "a" }, { id: "b", y: "b" }]} stack="stack" />,
  },
  {
    name: "BarChart",
    covers: ["BarChart"],
    element: (ref) => <BarChart ref={asRef<HTMLElement>(ref)} data={CHART_ROWS} x="m" series={[{ id: "a", y: "a" }]} />,
  },
  {
    name: "BarList",
    covers: ["BarList"],
    element: (ref) => <BarList ref={asRef<HTMLDivElement>(ref)} items={[{ label: "/home", value: 420 }, { label: "/pricing", value: 210 }]} />,
  },
  {
    name: "BarRace",
    covers: ["BarRace"],
    element: (ref) => <BarRace ref={asRef<HTMLElement>(ref)} frames={[{ time: 2024, values: { a: 3, b: 5 } }, { time: 2025, values: { a: 6, b: 4 } }]} />,
  },
  {
    name: "BeeswarmChart",
    covers: ["BeeswarmChart"],
    element: (ref) => <BeeswarmChart ref={asRef<HTMLElement>(ref)} data={CHART_ROWS} value="a" />,
  },
  {
    name: "BoxPlot",
    covers: ["BoxPlot"],
    element: (ref) => <BoxPlot ref={asRef<HTMLElement>(ref)} data={[{ g: "A", v: 3 }, { g: "A", v: 5 }, { g: "B", v: 8 }, { g: "B", v: 6 }]} group="g" value="v" />,
  },
  {
    name: "BulletChart",
    covers: ["BulletChart"],
    element: (ref) => <BulletChart ref={asRef<HTMLDivElement>(ref)} value={62} target={70} />,
  },
  {
    name: "BumpChart",
    covers: ["BumpChart"],
    element: (ref) => <BumpChart ref={asRef<HTMLElement>(ref)} data={[{ p: 2024, t: "A", v: 3 }, { p: 2024, t: "B", v: 5 }, { p: 2025, t: "A", v: 6 }, { p: 2025, t: "B", v: 4 }]} x="p" series="t" value="v" />,
  },
  {
    name: "ButterflyChart",
    covers: ["ButterflyChart"],
    element: (ref) => <ButterflyChart ref={asRef<HTMLElement>(ref)} data={[{ label: "A", left: 3, right: 5 }, { label: "B", left: 4, right: 2 }]} />,
  },
  {
    name: "CalendarHeatmap",
    covers: ["CalendarHeatmap"],
    element: (ref) => <CalendarHeatmap ref={asRef<HTMLElement>(ref)} data={[{ d: "2026-01-02", c: 3 }, { d: "2026-01-05", c: 8 }]} date="d" value="c" />,
  },
  {
    name: "CandlestickChart",
    covers: ["CandlestickChart"],
    element: (ref) => <CandlestickChart ref={asRef<HTMLElement>(ref)} data={[{ t: "2026-01-02", o: 10, h: 12, l: 9, c: 11 }, { t: "2026-01-05", o: 11, h: 13, l: 10, c: 10.5 }]} x="t" open="o" high="h" low="l" close="c" />,
  },
  {
    name: "Chart",
    covers: ["Chart"],
    element: (ref) => <Chart ref={asRef<HTMLElement>(ref)} data={CHART_ROWS} x="m"><LineSeries id="a" y="a" /></Chart>,
  },
  {
    name: "ChartExport",
    covers: ["ChartExport"],
    element: (ref) => <ChartExport ref={asRef<HTMLDivElement>(ref)}><svg viewBox="0 0 10 10" /></ChartExport>,
  },
  {
    name: "ChartInsights",
    covers: ["ChartInsights", "InsightList", "ChartSummary"],
    element: (ref) => (
      <Chart ref={asRef<HTMLElement>(ref)} data={CHART_ROWS} x={(_, i) => i}>
        <LineSeries id="a" y="a" />
        <ChartInsights list="bottom" />
        <InsightList position="top" />
        <ChartSummary />
      </Chart>
    ),
  },
  {
    name: "ChartSonify",
    covers: ["ChartSonify"],
    element: (ref) => (
      <Chart ref={asRef<HTMLElement>(ref)} data={CHART_ROWS} x={(_, i) => i}>
        <LineSeries id="a" y="a" />
        <ChartSonify />
      </Chart>
    ),
  },
  {
    name: "ChartZoom",
    covers: ["ChartZoom"],
    element: (ref) => (
      <Chart ref={asRef<HTMLElement>(ref)} data={CHART_ROWS} x={(_, i) => i}>
        <LineSeries id="a" y="a" />
        <ChartZoom />
      </Chart>
    ),
  },
  {
    name: "ComboChart",
    covers: ["ComboChart"],
    element: (ref) => <ComboChart ref={asRef<HTMLElement>(ref)} data={CHART_ROWS} x="m" series={[{ id: "a", type: "bar", y: "a" }]} />,
  },
  {
    name: "DiffChart",
    covers: ["DiffChart"],
    element: (ref) => <DiffChart ref={asRef<HTMLElement>(ref)} data={CHART_ROWS} x={(_, i) => i} a="a" b="b" />,
  },
  {
    name: "DumbbellChart",
    covers: ["DumbbellChart"],
    element: (ref) => <DumbbellChart ref={asRef<HTMLElement>(ref)} data={CHART_ROWS} label="m" start="b" end="a" />,
  },
  {
    name: "FunnelChart",
    covers: ["FunnelChart"],
    element: (ref) => <FunnelChart ref={asRef<HTMLElement>(ref)} steps={[{ label: "Visit", value: 100 }, { label: "Paid", value: 20 }]} />,
  },
  {
    name: "GanttChart",
    covers: ["GanttChart"],
    element: (ref) => <GanttChart ref={asRef<HTMLElement>(ref)} tasks={[{ id: "a", name: "Design", start: "2026-01-05", end: "2026-01-09" }, { id: "b", name: "Build", start: "2026-01-12", end: "2026-01-23", dependsOn: ["a"] }]} />,
  },
  {
    name: "GaugeChart",
    covers: ["GaugeChart"],
    element: (ref) => <GaugeChart ref={asRef<HTMLDivElement>(ref)} value={62} />,
  },
  {
    name: "HeatmapChart",
    covers: ["HeatmapChart"],
    element: (ref) => <HeatmapChart ref={asRef<HTMLElement>(ref)} data={CHART_ROWS} x="m" y={() => "a"} value="a" />,
  },
  {
    name: "HistogramChart",
    covers: ["HistogramChart"],
    element: (ref) => <HistogramChart ref={asRef<HTMLElement>(ref)} values={[3, 5, 4, 8, 6, 9]} />,
  },
  {
    name: "LineChart",
    covers: ["LineChart"],
    element: (ref) => <LineChart ref={asRef<HTMLElement>(ref)} data={CHART_ROWS} x="m" series={[{ id: "a", y: "a" }]} />,
  },
  {
    name: "LiquidGauge",
    covers: ["LiquidGauge"],
    element: (ref) => <LiquidGauge ref={asRef<HTMLDivElement>(ref)} value={62} />,
  },
  {
    name: "LiveChart",
    covers: ["LiveChart"],
    element: (ref) => <LiveChart ref={asRef<HTMLElement>(ref)} data={[{ t: 0, value: 3 }, { t: 1000, value: 5 }, { t: 2000, value: 4 }]} />,
  },
  {
    name: "LollipopChart",
    covers: ["LollipopChart"],
    element: (ref) => <LollipopChart ref={asRef<HTMLElement>(ref)} data={[{ label: "A", value: 3 }, { label: "B", value: 5 }]} />,
  },
  {
    name: "MarimekkoChart",
    covers: ["MarimekkoChart"],
    element: (ref) => <MarimekkoChart ref={asRef<HTMLElement>(ref)} data={[{ label: "A", values: { x: 3, y: 5 } }, { label: "B", values: { x: 4, y: 8 } }]} />,
  },
  {
    name: "MorphChart",
    covers: ["MorphChart"],
    element: (ref) => <MorphChart ref={asRef<HTMLElement>(ref)} data={CHART_ROWS} label="m" value="a" />,
  },
  {
    name: "NetworkGraph",
    covers: ["NetworkGraph"],
    element: (ref) => <NetworkGraph ref={asRef<HTMLElement>(ref)} nodes={[{ id: "a" }, { id: "b" }, { id: "c" }]} links={[{ source: "a", target: "b" }, { source: "b", target: "c" }]} />,
  },
  {
    name: "ParallelCoordinates",
    covers: ["ParallelCoordinates"],
    element: (ref) => <ParallelCoordinates ref={asRef<HTMLElement>(ref)} data={[{ a: 1, b: 4 }, { a: 3, b: 2 }]} dimensions={[{ key: "a" }, { key: "b" }]} />,
  },
  {
    name: "PictogramChart",
    covers: ["PictogramChart"],
    element: (ref) => <PictogramChart ref={asRef<HTMLElement>(ref)} data={[{ label: "A", value: 3 }, { label: "B", value: 1.5 }]} />,
  },
  {
    name: "PieChart",
    covers: ["PieChart"],
    element: (ref) => <PieChart ref={asRef<HTMLElement>(ref)} data={CHART_ROWS} value="a" label="m" />,
  },
  {
    name: "QuadrantChart",
    covers: ["QuadrantChart"],
    element: (ref) => <QuadrantChart ref={asRef<HTMLElement>(ref)} data={[{ label: "A", x: 2, y: 8 }, { label: "B", x: 7, y: 3 }]} />,
  },
  {
    name: "RadarChart",
    covers: ["RadarChart"],
    element: (ref) => <RadarChart ref={asRef<HTMLElement>(ref)} data={CHART_ROWS} axis="m" series={[{ id: "a", value: "a" }]} />,
  },
  {
    name: "RadialBarChart",
    covers: ["RadialBarChart"],
    element: (ref) => <RadialBarChart ref={asRef<HTMLElement>(ref)} data={[{ label: "A", value: 3 }, { label: "B", value: 5 }]} />,
  },
  {
    name: "RadialClock",
    covers: ["RadialClock"],
    element: (ref) => <RadialClock ref={asRef<HTMLElement>(ref)} data={[3, 5, 4, 8, 6, 2]} />,
  },
  {
    name: "RidgelineChart",
    covers: ["RidgelineChart"],
    element: (ref) => <RidgelineChart ref={asRef<HTMLElement>(ref)} data={[{ g: "A", v: 3 }, { g: "A", v: 5 }, { g: "B", v: 8 }, { g: "B", v: 6 }]} group="g" value="v" />,
  },
  {
    name: "RoseChart",
    covers: ["RoseChart"],
    element: (ref) => <RoseChart ref={asRef<HTMLElement>(ref)} data={[{ label: "A", value: 3 }, { label: "B", value: 5 }]} />,
  },
  {
    name: "SankeyChart",
    covers: ["SankeyChart"],
    element: (ref) => <SankeyChart ref={asRef<HTMLElement>(ref)} nodes={[{ id: "a" }, { id: "b" }, { id: "c" }]} links={[{ source: "a", target: "b", value: 3 }, { source: "a", target: "c", value: 2 }]} />,
  },
  {
    name: "ScatterChart",
    covers: ["ScatterChart"],
    element: (ref) => <ScatterChart ref={asRef<HTMLElement>(ref)} data={CHART_ROWS} x={(_, i) => i} y="a" />,
  },
  {
    name: "ScrollyChart",
    covers: ["ScrollyChart"],
    element: (ref) => <ScrollyChart ref={asRef<HTMLElement>(ref)} steps={[{ id: "a", content: "One", state: 1 }, { id: "b", content: "Two", state: 2 }]} render={(state) => <p>{state}</p>} />,
  },
  {
    name: "SlopeChart",
    covers: ["SlopeChart"],
    element: (ref) => <SlopeChart ref={asRef<HTMLElement>(ref)} data={CHART_ROWS} label="m" from="b" to="a" />,
  },
  {
    name: "SmallMultiples",
    covers: ["SmallMultiples"],
    element: (ref) => <SmallMultiples ref={asRef<HTMLElement>(ref)} data={[{ g: "A", t: 0, v: 3 }, { g: "A", t: 1, v: 5 }, { g: "B", t: 0, v: 4 }, { g: "B", t: 1, v: 8 }]} facet="g" x="t" y="v" />,
  },
  {
    name: "Sparkline",
    covers: ["Sparkline"],
    element: (ref) => <Sparkline ref={asRef<HTMLElement>(ref)} data={[3, 5, 4, 8]} />,
  },
  {
    name: "SpiralChart",
    covers: ["SpiralChart"],
    element: (ref) => <SpiralChart ref={asRef<HTMLElement>(ref)} data={[3, 5, 4, 8, 2, 6, 7, 1].map((value, i) => ({ label: `P${i}`, value }))} />,
  },
  {
    name: "StatCard",
    covers: ["StatCard"],
    element: (ref) => <StatCard ref={asRef<HTMLElement>(ref)} label="Revenue" value={42} trend={[3, 5, 4, 8]} />,
  },
  {
    name: "StatusTracker",
    covers: ["StatusTracker"],
    element: (ref) => <StatusTracker ref={asRef<HTMLElement>(ref)} items={[{ date: "2026-01-01", status: "up" }, { date: "2026-01-02", status: "down" }]} />,
  },
  {
    name: "StreamChart",
    covers: ["StreamChart"],
    element: (ref) => <StreamChart ref={asRef<HTMLElement>(ref)} data={CHART_ROWS} x="m" series={["a", "b"]} />,
  },
  {
    name: "SunburstChart",
    covers: ["SunburstChart"],
    element: (ref) => <SunburstChart ref={asRef<HTMLElement>(ref)} data={TREE_ROWS} value="v" label="l" />,
  },
  {
    name: "TreemapChart",
    covers: ["TreemapChart"],
    element: (ref) => <TreemapChart ref={asRef<HTMLElement>(ref)} data={TREE_ROWS} value="v" label="l" />,
  },
  {
    name: "WaffleChart",
    covers: ["WaffleChart"],
    element: (ref) => <WaffleChart ref={asRef<HTMLElement>(ref)} data={[{ label: "A", value: 3 }, { label: "B", value: 5 }]} />,
  },
  {
    name: "WaterfallChart",
    covers: ["WaterfallChart"],
    element: (ref) => <WaterfallChart ref={asRef<HTMLElement>(ref)} data={[{ l: "Start", v: 10 }, { l: "Sales", v: 4 }]} label="l" value="v" />,
  },
  {
    name: "WhatIfChart",
    covers: ["WhatIfChart"],
    element: (ref) => <WhatIfChart ref={asRef<HTMLElement>(ref)} data={CHART_ROWS} x="m" y="a" editableFrom={2} />,
  },
  {
    name: "WordCloud",
    covers: ["WordCloud"],
    element: (ref) => <WordCloud ref={asRef<HTMLElement>(ref)} data={[{ text: "fast", value: 8 }, { text: "easy", value: 5 }]} />,
  },
  {
    name: "YouDrawIt",
    covers: ["YouDrawIt"],
    element: (ref) => <YouDrawIt ref={asRef<HTMLElement>(ref)} data={CHART_ROWS} x="m" y="a" revealFrom={2} />,
  },
];

/** Widget fixtures whose server HTML must contain exactly one tabindex="0" (design 11.2 ssr row). */
export const singleTabStopFixtures = [
  "Dock",
  "RadioGroup",
  "RadioGroup with defaultValue",
  "SegmentedControl",
  "SegmentedControl with defaultValue",
  "Tabs",
  "Tabs with defaultValue",
];

/**
 * One probe per public hook export (keyed by export name). smoke.test.tsx calls each probe inside a
 * component, so hooks run with real React rendering in both themes.
 */
export const hookProbes: Record<string, () => unknown> = {
  useClickOutside: () => {
    const ref = useRef<HTMLElement>(null);
    useClickOutside(ref, () => {});
    return ref;
  },
  useControllableState: () => useControllableState({ defaultValue: 1 }),
  useCopyToClipboard: () => useCopyToClipboard(),
  useElementSize: () => {
    const ref = useRef<HTMLElement>(null);
    return useElementSize(ref);
  },
  useFlyToCart: () => useFlyToCart(),
  useFocusTrap: () => {
    const ref = useRef<HTMLElement>(null);
    useFocusTrap(ref);
    return ref;
  },
  useMediaQuery: () => useMediaQuery("(min-width: 640px)"),
  useMousePosition: () => useMousePosition(),
  usePointerProximity: () => {
    const ref = useRef<HTMLElement>(null);
    return usePointerProximity(ref);
  },
  usePrefersReducedMotion: () => usePrefersReducedMotion(),
  useScrollDirection: () => useScrollDirection(),
  useScrollVelocity: () => useScrollVelocity(),
  useToast: () => useToast(),
  useUndo: () => useUndo(),
  useViewTransition: () => useViewTransition(),
};
