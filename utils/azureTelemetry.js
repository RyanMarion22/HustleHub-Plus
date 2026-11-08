const { useAzureMonitor } = require('@azure/monitor-opentelemetry');

function initializeAzureTelemetry() {
    const connectionString =
        process.env.APPLICATIONINSIGHTS_CONNECTION_STRING;

    if (!connectionString) {
        console.log(
            'Azure Monitor Application Insights is not configured. Local logging remains enabled.'
        );
        return;
    }

    useAzureMonitor({
        azureMonitorExporterOptions: {
            connectionString
        },
        instrumentationOptions: {
            console: {
                enabled: true
            }
        },
        samplingRatio: 1,
        enableLiveMetrics: true,
        enableStandardMetrics: true
    });

    console.log(
        'Azure Monitor Application Insights telemetry initialized.'
    );
}

module.exports = { initializeAzureTelemetry };