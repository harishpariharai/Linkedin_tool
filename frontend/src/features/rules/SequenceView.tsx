import Link from "next/link";
import { Card, Chip, PageHeader, SampleNote } from "@/common/components";
import { FOLLOW_UP_WAIT_DAYS } from "@/config/app.config";
import { DEMO_LEADS, SEQUENCE_STEPS } from "@/mocks/sequence";

const LABEL = "mb-1 text-[11px] font-semibold tracking-wide text-muted";
const MESSAGE = "rounded-lg bg-canvas p-2.5 text-xs leading-normal whitespace-pre-line";

/** Day each step is sent on, counted from the first message. */
const startDay = (step: number) => FOLLOW_UP_WAIT_DAYS.slice(0, step).reduce((sum, days) => sum + days, 0);

export function SequenceView() {
  return (
    <>
      <Link href="/rules" className="self-start text-[13px] font-medium hover:text-brand">← Automation rules</Link>
      <PageHeader title="The 5-touch sequence" subtitle="Each touch has a WhatsApp and an email version. Any reply on any channel stops the sequence." />
      <SampleNote>Example messages and made-up leads that show how a sequence plays out. Text in [brackets] is filled in for each lead.</SampleNote>
      <div className="overflow-x-auto pb-2">
        <div className="grid items-start gap-3 md:grid-cols-2 xl:grid-cols-[repeat(6,280px)]">
          {SEQUENCE_STEPS.map((step, index) => (
            <Card key={step.name} className="flex flex-col gap-2.5 p-3.5 text-[13px]">
              <div className="flex items-center justify-between gap-2"><h2 className="font-bold">{step.name}</h2><Chip>Day {startDay(index)}{index === SEQUENCE_STEPS.length - 1 && " +"}</Chip></div>
              <p><b>Goal:</b> {step.goal}</p>
              <div className="flex flex-wrap gap-1"><Chip>{step.channels}</Chip><Chip tone={step.mode === "Human approves" ? "brand" : "success"}>{step.mode}</Chip></div>
              <div><div className={LABEL}>WHATSAPP</div><div className={MESSAGE}>{step.whatsapp}</div></div>
              <div><div className={LABEL}>EMAIL</div><div className={MESSAGE}><b>{step.subject}</b>{"\n"}{step.email}</div></div>
              <p className="text-xs text-muted">{step.rule}</p>
            </Card>
          ))}
        </div>
      </div>
      <Card className="overflow-x-auto p-0">
        <div className="flex flex-wrap items-baseline justify-between gap-2 p-4"><h2 className="font-semibold">12 demo leads — one at every point in the journey</h2><span className="text-xs text-muted">As if today were Mon 30 Nov</span></div>
        <table className="stack-table w-full xl:min-w-[1250px] text-[13px]">
          <thead className="bg-canvas text-left text-xs text-muted"><tr>{["Lead", "Source", "Owner", "Sends from", "Touches so far", "Stage", "AI read of last reply", "Next"].map((title) => <th key={title} scope="col" className="p-3 font-semibold">{title}</th>)}</tr></thead>
          <tbody>
            {DEMO_LEADS.map((lead) => (
              <tr key={lead.name} className="border-t border-line-soft align-top [&>td]:p-3">
                <td className="stack-title"><b>{lead.name}</b><div className="text-xs text-muted">{lead.company}</div></td>
                <td data-label="Source">{lead.source}</td><td data-label="Owner">{lead.owner}</td><td data-label="Sends from">{lead.from}</td><td data-label="Touches so far">{lead.touches}</td>
                <td data-label="Stage"><Chip tone={lead.tone}>{lead.stage}</Chip></td><td data-label="AI read of last reply">{lead.ai}</td><td data-label="Next">{lead.next}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </>
  );
}
