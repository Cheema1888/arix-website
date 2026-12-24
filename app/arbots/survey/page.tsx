import type { Metadata } from "next";
import { ArbotsSurvey } from "../../components/ArbotsSurvey";

export const metadata: Metadata = {
  title: { absolute: "Ten questions about caring for a parent | ARbots" },
  description: "Ten short, anonymous questions that help us build VBot around what families need.",
};

export default function ArbotsSurveyPage() {
  return (
    <main className="ab-main ab-page">
      <div className="ab-shell ab-survey-layout">
        <div>
          <h1>Ten questions about caring for a parent</h1>
          <p className="ab-lead">Your answers decide what we build first. They are anonymous and take about two minutes.</p>
        </div>
        <ArbotsSurvey />
      </div>
    </main>
  );
}
