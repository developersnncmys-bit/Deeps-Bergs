import { MembershipPanel } from "@/components/account/MembershipPanel";

/**
 * Public marketing page for the Membership Programme.
 * MembershipPanel already handles both the "not subscribed" (plans grid) and
 * the "subscribed" (dashboard) states, so a single component serves the
 * marketing visitor and the signed-in member.
 */
export default function MembershipMarketingPage() {
  return (
    <div className="mx-auto max-w-[1340px] px-4 pb-16 pt-10 sm:px-6 lg:px-10">
      <MembershipPanel />
    </div>
  );
}
