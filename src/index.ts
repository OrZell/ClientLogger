import pino, { Logger as PinoLogger } from "pino";

export interface IFlowEventService {
    getCubeName(): string;
    getCubeUniqueName(): string;
    getUsername(): string;
}

type TLoggerSettings = {
    logURL: string;
    logRoute: string;
    serviceName: string;
    env: string;
}

type TLogMetadata = {
    cubeName?: string;
    cubeUniqueName?: string;
    userName?: string;
}

class Logger {
    private logger: PinoLogger;
    private metadata: TLogMetadata = {};
    private settings: TLoggerSettings;
    private intervalId: NodeJS.Timeout | null = null;
    private shouldConsoleLog: boolean;
    private flowEventService: IFlowEventService | null = null;
    private neccessaryMethods: string[] = ['getcubename', 'getcubeuniquename', 'getusername']
    private neccessaryMethodsAndValues: Map<string, string> = new Map<string, string>([
        ["getcubename", "cubeName"],
        ["getcubeuniquename", "cubeUniqueName"],
        ["getusername", "userName"]
    ]);
    private methodsInFES: string[] = [];
    private sign: Boolean = false;
    private neccessaryMethodsAllowed: Map<string, boolean> = new Map<string, boolean>([
        ["getcubename", false],
        ["getcubeuniquename", false],
        ["getusername", false]
    ]);

    constructor() {
        // Read env vars, fallback to defaults
        const baseURL = (globalThis as any).process?.env?.BASE_URL || 'http://localhost:3000';
        const logsRoute = (globalThis as any).process?.env?.LOGS_ROUTE || '/logs';
        const serviceName = (globalThis as any).process?.env?.SERVICE_NAME || 'client-service';
        const env = (globalThis as any).process?.env?.ENV || 'development';

        this.settings = {
            logURL: baseURL + logsRoute,
            logRoute: logsRoute,
            serviceName,
            env,
        };

        this.shouldConsoleLog = env !== 'production';

        // Configure Pino for browser
        this.logger = pino({
            browser: {
                transmit: {
                    send: (level: any, logEvent: any) => {
                        // Send to server if needed
                        fetch(this.settings.logURL, {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify(logEvent),
                        }).catch(console.error);
                    },
                },
            },
        });

        // Start polling for flowEventService readiness when it is registered
        // this.startPolling();
    }

    public setFlowEventService(service: IFlowEventService) {
        this.flowEventService = service;
    }

    private setMethos() {
        if (!this.flowEventService || this.sign) {
            return this.methodsInFES;
        }

        const FESMethdos: string[] = Object.keys(this.flowEventService);
        const FESMethdosAsEnumarate: [number, string][] = FESMethdos.map((key, index) => [index, key]);
        const onlyGetMethods: [number, string][] = FESMethdosAsEnumarate.filter(element => element[1].startsWith('get'));
        const onlyGetMethodsToLowercase: [number, string][] = onlyGetMethods.map(element => [element[0], element[1].toLowerCase()]);
        const indexes_of_methods: number[] = [];

        this.neccessaryMethods.forEach(neccessary_method => {
            onlyGetMethodsToLowercase.forEach(index_method => {
                if (index_method[1] === neccessary_method) {
                    indexes_of_methods.push(index_method[0]);
                    this.neccessaryMethodsAllowed.set(neccessary_method, true)
                }
            })
        });

        for (let i = 0; i < indexes_of_methods.length; i++) {
            this.methodsInFES.push(FESMethdos[i]);
        }

    }

    private tryGetValues() {
        if (!this.flowEventService) {
            return;
        }

        try {
            for (let index = 0; index < this.neccessaryMethods.length; index++) {
                this.metadata[]
            }
        }
    }

    // private startPolling() {
    //     this.intervalId = setInterval(() => {
    //         if (!this.flowEventService) {
    //             return;
    //         }

    //         try {
    //             const cubeName = this.flowEventService.getCubeName();
    //             const cubeUniqueName = this.flowEventService.getCubeUniqueName();
    //             const userName = this.flowEventService.getUsername();

    //             // Assume ready if all return non-empty strings
    //             if (cubeName && cubeUniqueName && userName) {
    //                 this.metadata = {
    //                     cubeName,
    //                     cubeUniqueName,
    //                     userName,
    //                 };
    //                 if (this.intervalId) {
    //                     clearInterval(this.intervalId);
    //                     this.intervalId = null;
    //                 }
    //             }
    //         } catch (error) {
    //             // Not ready yet
    //         }
    //     }, 1000); // Poll every second
    // }

    private getFullLog(extra?: Record<string, any>) {
        return {
            timestamp: new Date().toISOString(),
            ...this.metadata,
            ...extra,
            serviceName: this.settings.serviceName,
        };
    }

    public info(message: string, extra?: Record<string, any>) {
        const logData = this.getFullLog(extra);
        this.logger.info(logData, message);
        if (this.shouldConsoleLog) {
            console.info('[INFO]', message, logData);
        }
    }

    public error(message: string, extra?: Record<string, any>) {
        const logData = this.getFullLog(extra);
        this.logger.error(logData, message);
        if (this.shouldConsoleLog) {
            console.error('[ERROR]', message, logData);
        }
    }

    public warn(message: string, extra?: Record<string, any>) {
        const logData = this.getFullLog(extra);
        this.logger.warn(logData, message);
        if (this.shouldConsoleLog) {
            console.warn('[WARN]', message, logData);
        }
    }

    public debug(message: string, extra?: Record<string, any>) {
        const logData = this.getFullLog(extra);
        this.logger.debug(logData, message);
        if (this.shouldConsoleLog) {
            console.debug('[DEBUG]', message, logData);
        }
    }
}

// Export default instance
const logger = new Logger();

export const setFlowEventService = (service: IFlowEventService) => {
    logger.setFlowEventService(service);
};

export default logger;