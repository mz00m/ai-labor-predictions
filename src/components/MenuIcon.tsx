import { BooksIcon } from "@phosphor-icons/react/dist/ssr/Books";
import { ChartBarIcon } from "@phosphor-icons/react/dist/ssr/ChartBar";
import { InfoIcon } from "@phosphor-icons/react/dist/ssr/Info";
import { BriefcaseIcon } from "@phosphor-icons/react/dist/ssr/Briefcase";
import { ToolboxIcon } from "@phosphor-icons/react/dist/ssr/Toolbox";
import { ListChecksIcon } from "@phosphor-icons/react/dist/ssr/ListChecks";
import { ScalesIcon } from "@phosphor-icons/react/dist/ssr/Scales";
import { ClipboardTextIcon } from "@phosphor-icons/react/dist/ssr/ClipboardText";
import { FoldersIcon } from "@phosphor-icons/react/dist/ssr/Folders";
import { MapTrifoldIcon } from "@phosphor-icons/react/dist/ssr/MapTrifold";
import { NewspaperIcon } from "@phosphor-icons/react/dist/ssr/Newspaper";
import { BuildingsIcon } from "@phosphor-icons/react/dist/ssr/Buildings";
import { TargetIcon } from "@phosphor-icons/react/dist/ssr/Target";
import { BinocularsIcon } from "@phosphor-icons/react/dist/ssr/Binoculars";
import { ColumnsIcon } from "@phosphor-icons/react/dist/ssr/Columns";
import { FactoryIcon } from "@phosphor-icons/react/dist/ssr/Factory";
import { GaugeIcon } from "@phosphor-icons/react/dist/ssr/Gauge";
import { ChartPieSliceIcon } from "@phosphor-icons/react/dist/ssr/ChartPieSlice";
import { SlidersHorizontalIcon } from "@phosphor-icons/react/dist/ssr/SlidersHorizontal";
import { FilePlusIcon } from "@phosphor-icons/react/dist/ssr/FilePlus";
import { DatabaseIcon } from "@phosphor-icons/react/dist/ssr/Database";
import { BookmarksIcon } from "@phosphor-icons/react/dist/ssr/Bookmarks";
import { ChartLineIcon } from "@phosphor-icons/react/dist/ssr/ChartLine";
import { TagIcon } from "@phosphor-icons/react/dist/ssr/Tag";
import { ClockCounterClockwiseIcon } from "@phosphor-icons/react/dist/ssr/ClockCounterClockwise";
import { CalendarDotsIcon } from "@phosphor-icons/react/dist/ssr/CalendarDots";
import { RulerIcon } from "@phosphor-icons/react/dist/ssr/Ruler";
import { ArrowCounterClockwiseIcon } from "@phosphor-icons/react/dist/ssr/ArrowCounterClockwise";

// Only load this set when a visitor opens a menu. A recently viewed
// job uses the history arrow, separate from the job directory link.
const icons = {
  "/research": BooksIcon,
  "/predictions": ChartBarIcon,
  "/about": InfoIcon,
  "/jobs": BriefcaseIcon,
  "/scorecard": ToolboxIcon,
  "/task-visualizer": ListChecksIcon,
  "/occupation-exposure": ScalesIcon,
  "/assessment": ClipboardTextIcon,
  "/assessment/dashboard": FoldersIcon,
  "/growth": ChartLineIcon,
  "/map": MapTrifoldIcon,
  "/weekly": NewspaperIcon,
  "/companies": BuildingsIcon,
  "/track-record": TargetIcon,
  "/work-in-2046": BinocularsIcon,
  "/compare": ColumnsIcon,
  "/signals": FactoryIcon,
  "/productivity": GaugeIcon,
  "/task-visualizer/economy": ChartPieSliceIcon,
  "/model": SlidersHorizontalIcon,
  "/suggest": FilePlusIcon,
  "/data-sources": DatabaseIcon,
  "/learn/reading-list": BookmarksIcon,
  "/j-curve": ChartLineIcon,
  "/demand-elasticity": TagIcon,
  "/history": ClockCounterClockwiseIcon,
  "/future": CalendarDotsIcon,
  "/methodology": RulerIcon,
};

export default function MenuIcon({ href }: { href: string }) {
  const Symbol = icons[href as keyof typeof icons] ?? ArrowCounterClockwiseIcon;
  return <Symbol aria-hidden="true" size={19} weight="duotone" className="shrink-0 text-[var(--accent-text)]" />;
}
