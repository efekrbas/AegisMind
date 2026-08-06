import { NextRequest } from 'next/server';
import { TelemetryAnalyzerAgent } from '../../../lib/agents/analyzer';
import { RemediationAgent } from '../../../lib/agents/remediator';

export async function POST(req: NextRequest) {
  try {
    const payload = await req.json();
    const { logs, metrics } = payload;

    const encoder = new TextEncoder();

    // Setup Server-Sent Events (SSE) Stream
    const stream = new ReadableStream({
      async start(controller) {
        const sendEvent = (eventData: any) => {
          controller.enqueue(encoder.encode(`data: ${JSON.stringify(eventData)}\n\n`));
        };

        const sendLog = (message: string) => {
          sendEvent({ type: 'log', message });
        };

        try {
          // Initialize and run the Analyzer Agent
          sendLog('[System] Initializing Telemetry Analyzer Agent...');
          const analyzer = new TelemetryAnalyzerAgent();
          await analyzer.initialize();
          
          sendLog('[System] Analyzing telemetry payload...');
          const rca = await analyzer.analyze(logs || [], metrics || {});
          
          // Send RCA result to UI
          sendEvent({ type: 'rca', data: rca });

          // Initialize and run the Remediation Agent
          sendLog('[System] Initializing Remediation Agent...');
          const remediator = new RemediationAgent();
          await remediator.initialize();
          
          await remediator.executeRemediation(rca, (logStep) => {
            sendLog(logStep);
          });
          
          sendLog('[System] Automated remediation workflow complete.');
        } catch (error: any) {
          sendLog(`[Error] Workflow failed: ${error.message}`);
        } finally {
          controller.close();
        }
      }
    });

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache, no-transform',
        'Connection': 'keep-alive',
      },
    });

  } catch (error: any) {
    return new Response(JSON.stringify({ error: 'Invalid request payload or internal error' }), { 
      status: 400,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}
