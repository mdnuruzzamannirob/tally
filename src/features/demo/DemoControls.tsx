"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AppButton, toast } from "@/components/app-ui";
import { AppConfirmDialog } from "@/components/app-ui/app-confirm-dialog";
import { AuthCard, AuthHeader, AuthLayout } from "@/features/auth/AuthLayout";
import { webEnv } from "@/lib/env";
import { getErrorMessage } from "@/lib/api-error";
import { useDemoMutation, useResetDemoMutation } from "@/store/api/auth.api";
import { baseApi } from "@/store/api/base-api";
import { useAppDispatch } from "@/store/hooks";
import { setSession } from "@/store/slices/auth.slice";

export function DemoEntry() {
  const [start, { isLoading }] = useDemoMutation();
  const dispatch = useAppDispatch();
  const router = useRouter();
  const enter = async () => {
    try {
      const session = await start().unwrap();
      dispatch(baseApi.util.resetApiState());
      dispatch(setSession(session));
      router.replace("/dashboard");
    } catch (error) {
      toast.error(getErrorMessage(error, "The demo is unavailable. Please try again shortly."));
    }
  };
  return (
    <AuthLayout>
      <AuthCard>
        <AuthHeader
          title="Explore Tally"
          description="A job search workspace with fictional applications, notes and interviews."
        />
        <div className="space-y-4 text-sm text-muted-foreground">
          <p>Get your own sample workspace. No signup or password required.</p>
          <ol className="list-decimal space-y-1 pl-5">
            <li>Review your pipeline on the dashboard.</li>
            <li>Open Cedar Atlas and update a status or note.</li>
            <li>Explore interviews, then export your data in Settings.</li>
          </ol>
          <p>
            Use fictional information only. Workspaces expire after 24 hours. Email delivery and
            account security changes are disabled.
          </p>
          <AppButton className="w-full" loading={isLoading} onClick={() => void enter()}>
            Try demo
          </AppButton>
          <p>The first request may take longer if the demo service is waking up.</p>
        </div>
      </AuthCard>
    </AuthLayout>
  );
}

export function DemoNotice() {
  const [reset, { isLoading }] = useResetDemoMutation();
  const [confirm, setConfirm] = useState(false);
  const router = useRouter();
  if (webEnv.NEXT_PUBLIC_DEMO_MODE !== "true") return null;
  const restore = async () => {
    try {
      await reset().unwrap();
      setConfirm(false);
      router.replace("/dashboard");
      toast.success("Your sample workspace has been restored.");
    } catch (error) {
      toast.error(getErrorMessage(error, "Unable to reset your demo."));
    }
  };
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-muted px-4 py-2 text-xs text-foreground">
        <span>Demo · Fictional data · 24-hour workspace · Email and account changes disabled</span>
        <AppButton
          size="sm"
          variant="outline"
          disabled={isLoading}
          onClick={() => setConfirm(true)}
        >
          Reset sample data
        </AppButton>
      </div>
      <AppConfirmDialog
        open={confirm}
        onOpenChange={setConfirm}
        title="Reset your demo workspace?"
        description="This replaces your applications, notes, interviews and tags with the sample data. Other visitors are unaffected."
        confirmLabel="Reset sample data"
        onConfirm={() => void restore()}
      />
    </>
  );
}
