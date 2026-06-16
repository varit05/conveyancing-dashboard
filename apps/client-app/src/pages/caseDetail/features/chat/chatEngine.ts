import type { CaseData, Task, CaseEvent } from "../../../../data/models";
import { getCategoryLabel } from "../../../../data/transforms";
import { formatCurrency, formatDate } from "../../../../utils/format";

// ============================================================================
// Chat Engine — Rule-based QA using case data
// ============================================================================

export interface ChatContext {
  caseData: CaseData;
  tasks: Task[];
  events: CaseEvent[];
}

export interface ChatAnswer {
  content: string;
}

// Glossary of conveyancing terms
const GLOSSARY: Record<string, string> = {
  conveyancing:
    "Conveyancing is the legal process of transferring property ownership from one person to another.",
  exchange:
    "Exchange of contracts is when both buyer and seller sign the same contract and swap them. After this point, both parties are legally bound.",
  completion:
    "Completion is the final step when the purchase money is transferred and you officially become the owner of the property.",
  "stamp duty":
    "Stamp Duty Land Tax (SDLT) is a tax you pay when buying a property over a certain price.",
  searches:
    "Property searches are checks carried out on the property to uncover issues like planning, contamination, and drainage.",
  enquiries:
    "Pre-contract enquiries are questions raised by your solicitor to the seller's solicitor about the property.",
  title:
    "The title is the legal ownership of the property. A title search checks ownership and any restrictions.",
  mortgage:
    "A mortgage is a loan used to buy a property, secured against the property itself.",
  deposit:
    "The deposit is the amount you pay upfront (usually 10% of the purchase price), paid when contracts are exchanged.",
  covenant:
    "A covenant is a restriction or obligation attached to the property.",
  easement:
    "An easement is a right to use someone else's land for a specific purpose.",
  freehold:
    "Freehold means you own the property and the land it sits on outright, with no time limit.",
  "land registry":
    "The Land Registry keeps records of property ownership in England and Wales.",
  "indemnity insurance":
    "Indemnity insurance protects against a defect in the property's title or planning.",
  "building regulations":
    "Building regulations are standards for the design and construction of buildings.",
  epc: "An Energy Performance Certificate rates how energy efficient a property is, from A to G.",
  "council tax":
    "Council tax is a local tax paid to the council for local services.",
  "vacant possession":
    "Vacant possession means the property will be empty when you move in.",
};

type Intent =
  | "status"
  | "progress"
  | "blocked"
  | "timeline"
  | "financial"
  | "glossary"
  | "milestones"
  | "tasks"
  | "enquiries"
  | "general"
  | "greeting";

function detectIntent(query: string): Intent {
  const q = query.toLowerCase();

  if (
    q.includes("hello") ||
    q.includes("hi") ||
    q.includes("hey") ||
    q.includes("good morning")
  )
    return "greeting";

  if (
    q.includes("status") ||
    q.includes("what's happening") ||
    q.includes("where are we") ||
    q.includes("how is it going")
  )
    return "status";

  if (
    q.includes("progress") ||
    q.includes("how far") ||
    q.includes("how much") ||
    q.includes("percentage") ||
    q.includes("complete") ||
    q.includes("done")
  )
    return "progress";

  if (
    q.includes("block") ||
    q.includes("stuck") ||
    q.includes("delay") ||
    q.includes("hold") ||
    q.includes("waiting") ||
    q.includes("why can't")
  )
    return "blocked";

  if (
    q.includes("timeline") ||
    q.includes("when") ||
    q.includes("date") ||
    q.includes("exchange") ||
    q.includes("completion") ||
    q.includes("how long")
  )
    return "timeline";

  if (
    q.includes("cost") ||
    q.includes("price") ||
    q.includes("money") ||
    q.includes("fee") ||
    q.includes("stamp duty") ||
    q.includes("deposit") ||
    q.includes("mortgage") ||
    q.includes("financial")
  )
    return "financial";

  if (q.includes("milestone") || q.includes("achieved") || q.includes("reached"))
    return "milestones";

  if (
    q.includes("task") ||
    q.includes("what needs") ||
    q.includes("next step") ||
    q.includes("what's next")
  )
    return "tasks";

  if (q.includes("enquir") || q.includes("question") || q.includes("outstanding"))
    return "enquiries";

  for (const term of Object.keys(GLOSSARY)) {
    if (q.includes(term)) return "glossary";
  }

  return "general";
}

function generateAnswer(
  intent: Intent,
  _query: string,
  ctx: ChatContext,
): ChatAnswer {
  const { caseData, tasks, events } = ctx;
  const { case: caseRecord, property, parties, financials } = caseData;

  const completedTasks = tasks.filter((t) => t.status === "completed");
  const inProgressTasks = tasks.filter(
    (t) => t.status === "in_progress" || t.status === "in_review",
  );
  const blockedTasks = tasks.filter((t) => t.status === "blocked");
  const notStartedTasks = tasks.filter((t) => t.status === "not_started");

  const totalTasks = tasks.length;
  const completedCount = completedTasks.length;
  const progressPct =
    totalTasks > 0 ? Math.round((completedCount / totalTasks) * 100) : 0;

  switch (intent) {
    case "greeting":
      return {
        content: `Hello! I'm your conveyancing assistant. I can help you understand the progress of your property purchase at ${property.address.line_1}, ${property.address.city}. What would you like to know?`,
      };

    case "status":
      return {
        content: `Your case is currently **in progress** (${caseRecord.current_stage.replace("_", " ")} stage).\n\n- **${completedCount}** of **${totalTasks}** tasks complete (${progressPct}%)\n- **${inProgressTasks.length}** active tasks\n- **${blockedTasks.length}** blocked tasks\n- **${notStartedTasks.length}** not started\n\n${blockedTasks.length > 0 ? `⚠️ Blocked: "${blockedTasks[0].title}" — ${blockedTasks[0].blocked_reason || "waiting on dependencies"}` : "No tasks are currently blocked."}`,
      };

    case "progress":
      return {
        content: `Your case is **${progressPct}% complete**.\n\n- ✅ ${completedCount} completed\n- 🔄 ${inProgressTasks.length} in progress\n- 🔴 ${blockedTasks.length} blocked\n- ⬜ ${notStartedTasks.length} not started\n\nOpened: ${formatDate(caseRecord.created_at)} | Target: ${formatDate(caseRecord.target_completion_date)}`,
      };

    case "blocked": {
      if (blockedTasks.length === 0)
        return {
          content: "Good news — no tasks are currently blocked!",
        };
      const bt = blockedTasks[0];
      return {
        content: `**${bt.title}** is blocked.\n\n${bt.blocked_reason || "Waiting on dependencies."}\n\nYour conveyancer is actively working to resolve this.`,
      };
    }

    case "timeline":
      return {
        content: `Key dates:\n\n- **Case opened:** ${formatDate(caseRecord.created_at)}\n- **Estimated exchange:** ${formatDate(caseRecord.estimated_exchange_date)}\n- **Target completion:** ${formatDate(caseRecord.target_completion_date)}\n- **Mortgage offer expires:** ${formatDate(parties.mortgage_lender.offer_expiry)}`,
      };

    case "financial":
      return {
        content: `Financial summary:\n\n- **Purchase price:** ${formatCurrency(financials.purchase_price)}\n- **Mortgage:** ${formatCurrency(financials.mortgage_amount)}\n- **Deposit:** ${formatCurrency(financials.deposit)}\n- **Stamp duty:** ${formatCurrency(financials.stamp_duty)}\n- **Legal fees:** ${formatCurrency(financials.legal_fees_estimate)}\n- **Total cost:** ${formatCurrency(financials.total_estimated_cost)}`,
      };

    case "milestones": {
      const ms = events
        .filter((e) => e.type === "milestone.reached")
        .sort(
          (a, b) =>
            new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime(),
        );
      if (ms.length === 0) return { content: "No milestones reached yet." };
      const list = ms
        .map(
          (m) =>
            `- **${(m.payload as Record<string, string>).label || m.description}** (${formatDate(m.timestamp)})`,
        )
        .join("\n");
      return { content: `Milestones reached:\n\n${list}` };
    }

    case "tasks": {
      const next = [...inProgressTasks, ...notStartedTasks].slice(0, 5);
      if (next.length === 0) return { content: "All tasks complete! 🎉" };
      const list = next
        .map(
          (t) =>
            `- **${t.title}** (${t.status.replace("_", " ")}) — ${getCategoryLabel(t.category)}`,
        )
        .join("\n");
      return {
        content: `Current/upcoming tasks:\n\n${list}\n\nManaged by ${parties.buyer_conveyancer.handler}.`,
      };
    }

    case "enquiries": {
      const et = tasks.find((t) => t.enquiries);
      if (!et?.enquiries) return { content: "No enquiry info available." };
      const eq = et.enquiries;
      return {
        content: `Enquiry status:\n\n- Total: ${eq.total_raised}\n- Resolved: ${eq.resolved}\n- Outstanding: ${eq.outstanding}\n\n${eq.outstanding > 0 ? `${eq.outstanding} enquiries still being chased.` : "All resolved! 🎉"}`,
      };
    }

    case "glossary": {
      const q = _query.toLowerCase();
      for (const [term, def] of Object.entries(GLOSSARY)) {
        if (q.includes(term))
          return {
            content: `**${term.charAt(0).toUpperCase() + term.slice(1)}**\n\n${def}`,
          };
      }
      return {
        content: "I don't have a definition for that term. Try asking about conveyancing, exchange, completion, stamp duty, searches, enquiries, title, mortgage, deposit, covenant, freehold, or any other conveyancing term.",
      };
    }

    default:
      return {
        content: `I can help with:\n\n- **Status** — What's happening\n- **Progress** — How far along\n- **Blocked** — What's holding things up\n- **Timeline** — Key dates\n- **Financials** — Costs and fees\n- **Milestones** — What's been achieved\n- **Tasks** — What's being worked on\n- **Enquiries** — Outstanding questions\n- **Glossary** — Explain any term`,
      };
  }
}

// ============================================================================
// Public API
// ============================================================================

export function askQuestion(query: string, ctx: ChatContext): ChatAnswer {
  const intent = detectIntent(query);
  return generateAnswer(intent, query, ctx);
}

export function getSuggestedQuestions(): string[] {
  return [
    "What's happening with my case?",
    "How much progress has been made?",
    "What's blocking the case?",
    "When will we exchange contracts?",
    "How much will this cost me?",
    "What milestones have been reached?",
    "What are pre-contract enquiries?",
    "What does freehold mean?",
  ];
}