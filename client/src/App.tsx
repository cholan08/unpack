import { Suspense, lazy } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router';
import { HomePage } from '@/site/HomePage';
import { CoursePage, GlossaryPage } from '@/site/CoursePage';
import { StartPage } from '@/site/StartPage';
import { RoadmapPage } from '@/site/RoadmapPage';
import { GatePage } from '@/site/GatePage';
import { DashboardPage } from '@/site/DashboardPage';
import { CapstonePage } from '@/site/CapstonePage';
import { CommonErrorsPage } from '@/site/CommonErrorsPage';
import { ReviewPage } from '@/site/ReviewPage';
import { SkillpackPage } from '@/site/SkillpackPage';
import { SkillToolPage } from '@/site/SkillToolPage';
import { TechpackPage } from '@/site/TechpackPage';
import { HandnotePage } from '@/site/HandnotePage';
import { NotebooksPage } from '@/site/notebooks/NotebooksPage';
import { NotebookReader } from '@/site/notebooks/NotebookReader';
import { TopicPage } from '@/site/TopicPage';
import { LibraryPage } from '@/site/LibraryPage';
import { AboutPage } from '@/site/AboutPage';
import { PILLARS } from '@/content/pillars';
import { AppLayout } from '@/site/AppShell';
import { LessonShell } from '@/site/LessonShell';
import { LessonPageLazy } from '@/site/prefetch';
import { SearchProvider } from '@/site/Search';
import { NotFound } from '@/site/NotFound';
import { MentorDock } from '@/site/MentorDock';
import { Hotkeys } from '@/site/Hotkeys';
import { Toaster } from '@/site/Toaster';
import { LevelWatcher } from '@/site/doors/Levels';
import { ScrollMemory } from '@/site/ScrollMemory';
import { installSpotlight } from '@/lib/spotlight';

installSpotlight();

// The Manual: its own chunks, fetched the first time someone opens it.
const ManualPage = lazy(() => import('@/site/manual/ManualPage').then((m) => ({ default: m.ManualPage })));
const ChapterPage = lazy(() => import('@/site/manual/ChapterPage').then((m) => ({ default: m.ChapterPage })));
// A stage of the Manual (content/stages.ts): everything in it, group by group.
const StagePage = lazy(() => import('@/site/StagePage').then((m) => ({ default: m.StagePage })));
const LayerPage = lazy(() => import('@/site/LayerPage').then((m) => ({ default: m.LayerPage })));
const SubjectPage = lazy(() => import('@/site/fundamentals/SubjectPage').then((m) => ({ default: m.SubjectPage })));
// The two tools: the Playground (run code) and the Planner (stack, architecture, folders, workflows).
const PlaygroundPage = lazy(() => import('@/site/playground/PlaygroundPage').then((m) => ({ default: m.PlaygroundPage })));
const PlannerPage = lazy(() => import('@/site/planner/PlannerPage').then((m) => ({ default: m.PlannerPage })));
// The three doors into the Manual (Explore, Build, Path): one chunk each.
const ExplorePage = lazy(() => import('@/site/doors/ExplorePage').then((m) => ({ default: m.ExplorePage })));
const BuildPage = lazy(() => import('@/site/doors/BuildPage').then((m) => ({ default: m.BuildPage })));
const PathPage = lazy(() => import('@/site/doors/PathPage').then((m) => ({ default: m.PathPage })));
// Part IV's problem briefs: the forward-deployed engineer's path.
const BriefsPage = lazy(() => import('@/site/briefs/BriefsPage').then((m) => ({ default: m.BriefsPage })));
const BriefPage = lazy(() => import('@/site/briefs/BriefsPage').then((m) => ({ default: m.BriefPage })));

export function App() {
  return (
    <BrowserRouter>
      {/* new pages start at the top (or their #anchor); Back / Forward return to where you were */}
      <ScrollMemory />
      <SearchProvider>
        <Routes>
          {/* every page except the lesson player sits inside the app shell (sidebar / drawer) */}
          <Route element={<AppLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/start" element={<StartPage />} />
            <Route path="/manual" element={<Suspense fallback={null}><ManualPage /></Suspense>} />
            <Route path="/manual/:chapterId" element={<Suspense fallback={null}><ChapterPage /></Suspense>} />
            <Route path="/stage/:stageId" element={<Suspense fallback={null}><StagePage /></Suspense>} />
            <Route path="/stage/:stageId/:layerId" element={<Suspense fallback={null}><LayerPage /></Suspense>} />
            <Route path="/fundamentals/:subjectId" element={<Suspense fallback={null}><SubjectPage /></Suspense>} />
            <Route path="/playground" element={<Suspense fallback={null}><PlaygroundPage /></Suspense>} />
            <Route path="/planner" element={<Suspense fallback={null}><PlannerPage /></Suspense>} />
            <Route path="/explore" element={<Suspense fallback={null}><ExplorePage /></Suspense>} />
            <Route path="/build" element={<Suspense fallback={null}><BuildPage /></Suspense>} />
            <Route path="/path" element={<Suspense fallback={null}><PathPage /></Suspense>} />
            <Route path="/briefs" element={<Suspense fallback={null}><BriefsPage /></Suspense>} />
            <Route path="/briefs/:briefId" element={<Suspense fallback={null}><BriefPage /></Suspense>} />
            <Route path="/me" element={<DashboardPage />} />
            <Route path="/capstone" element={<CapstonePage />} />
            <Route path="/capstone/:milestoneId" element={<CapstonePage />} />
            <Route path="/review" element={<ReviewPage />} />
            <Route path="/skillpack" element={<SkillpackPage />} />
            <Route path="/skillpack/:toolId" element={<SkillToolPage />} />
            <Route path="/techpack" element={<TechpackPage />} />
            <Route path="/handnote" element={<HandnotePage />} />
            <Route path="/notebooks" element={<NotebooksPage />} />
            <Route path="/notebooks/:bookId" element={<NotebookReader />} />
            <Route path="/notebooks/:bookId/:pageId" element={<NotebookReader />} />
            <Route path="/errors" element={<CommonErrorsPage />} />
            {/* main topics + Projects (Start Here keeps its own /start page); must come before /:courseId */}
            {PILLARS.filter((p) => p.id !== 'start').map((p) => (
              <Route key={p.id} path={`/${p.id}`} element={<TopicPage id={p.id} />} />
            ))}
            <Route path="/library" element={<LibraryPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/:courseId" element={<CoursePage />} />
            <Route path="/:courseId/roadmap" element={<RoadmapPage />} />
            <Route path="/:courseId/gate/:partId" element={<GatePage />} />
            <Route path="/:courseId/glossary" element={<GlossaryPage />} />
            <Route path="*" element={<NotFound />} />
          </Route>
          {/* the lesson player is full screen: no sidebar */}
          <Route
            path="/:courseId/:lessonId"
            element={
              <Suspense fallback={<LessonShell />}>
                <LessonPageLazy />
              </Suspense>
            }
          />
        </Routes>
        {/* the AI mentor follows the learner across every page, lesson player included */}
        <MentorDock />
        {/* "G then …" page shortcuts and the "?" sheet, everywhere */}
        <Hotkeys />
        <Toaster />
        {/* records a level the moment it is earned, on any page (lesson player included) */}
        <LevelWatcher />
      </SearchProvider>
    </BrowserRouter>
  );
}
