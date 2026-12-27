import { Banner } from "./Banner";

/** Marks a screen, or part of it, that is not backed by real data yet. */
export const SampleNote = ({ children }: { children: React.ReactNode }) => (
  <Banner tone="warning"><b>Sample data.</b> {children}</Banner>
);
