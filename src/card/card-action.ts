import { CardActionConfig } from "../types";

interface ActionEnvironment {
  moreInfo: (entity: string) => void;
  navigate: (path: string) => void;
  openUrl: (url: string) => void;
  callService: (domain: string, service: string, data: Record<string, unknown>, target?: Record<string, unknown>) => void;
}

export function executeCardAction(action: CardActionConfig | undefined, entity: string | undefined, environment: ActionEnvironment) {
  const targetEntity = action?.entity ?? entity;
  switch (action?.action ?? (targetEntity ? "more-info" : "none")) {
    case "more-info":
      if (targetEntity) environment.moreInfo(targetEntity);
      break;
    case "toggle":
      if (targetEntity) environment.callService("homeassistant", "toggle", { entity_id: targetEntity });
      break;
    case "navigate":
      if (action?.navigation_path) environment.navigate(action.navigation_path);
      break;
    case "url":
      if (action?.url_path) environment.openUrl(action.url_path);
      break;
    case "call-service":
    case "perform-action": {
      const service = action?.perform_action ?? action?.service;
      if (typeof service === "string" && /^[a-z0-9_]+\.[a-z0-9_]+$/.test(service)) {
        const [domain, name] = service.split(".");
        environment.callService(domain, name, action?.data ?? action?.service_data ?? {}, action?.target);
      }
      break;
    }
  }
}
