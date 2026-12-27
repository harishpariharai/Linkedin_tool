"use client";

import type { MessageTemplate } from "@/common/types/template";
import { API_CONFIG } from "@/config/api.config";
import { STARTER_TEMPLATES } from "@/mocks/templates";
import { useBrowserState } from "./useBrowserState";

export const useTemplates = () =>
  useBrowserState<MessageTemplate[]>("easemyleads.templates.v1", STARTER_TEMPLATES, API_CONFIG.settings.templates);
