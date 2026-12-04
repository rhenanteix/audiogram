import posthog from 'posthog-js'

const posthogKey = import.meta.env.VITE_POSTHOG_KEY
const posthogHost = import.meta.env.VITE_POSTHOG_HOST

export const isPostHogConfigured = Boolean(posthogKey && posthogHost)

if (isPostHogConfigured) {
  posthog.init(posthogKey, {
    api_host: posthogHost,
    capture_exceptions: true,
    logs: {
      serviceName: 'audiogram-frontend',
      environment: import.meta.env.MODE,
    },
  })
} else if (import.meta.env.DEV) {
  if (!posthogKey) {
    console.error(
      'VITE_POSTHOG_KEY variable required by PostHog is missing or un-configured, this causes events to be silently missed. This error stops appearing once VITE_POSTHOG_KEY is configured',
    )
  }

  if (!posthogHost) {
    console.error(
      'VITE_POSTHOG_HOST variable required by PostHog is missing or un-configured, this causes events to be silently missed. This error stops appearing once VITE_POSTHOG_HOST is configured',
    )
  }
}

type PostHogLogAttributes = Parameters<typeof posthog.logger.info>[1]

export const posthogLogger = {
  info(message: string, attributes?: PostHogLogAttributes) {
    if (isPostHogConfigured) {
      posthog.logger.info(message, attributes)
    }
  },
}

export default posthog
