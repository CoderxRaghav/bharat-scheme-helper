import { defineMcp } from "@lovable.dev/mcp-js";
import searchSchemes from "./tools/search-schemes";
import getScheme from "./tools/get-scheme";
import checkEligibility from "./tools/check-eligibility";
import listExams from "./tools/list-exams";
import getExam from "./tools/get-exam";
import getLiveNews from "./tools/get-live-news";

export default defineMcp({
  name: "applywise-mcp",
  title: "ApplyWise — Indian Govt Schemes & Exams",
  version: "0.1.0",
  instructions:
    "Tools for exploring Indian government welfare schemes and competitive exams. Use `search_schemes` and `get_scheme` for scheme discovery, `check_eligibility` to match a citizen profile to schemes, `list_exams` and `get_exam` for exam info, and `get_live_news` for the latest updates.",
  tools: [searchSchemes, getScheme, checkEligibility, listExams, getExam, getLiveNews],
});
