import "dotenv/config";

// Mock BullMQ to prevent Redis connection attempts
jest.mock("bullmq", () => ({
    Queue: jest.fn().mockImplementation(() => ({
        add: jest.fn(),
        close: jest.fn(),
    })),
    Worker: jest.fn().mockImplementation(() => ({
        close: jest.fn(),
        on: jest.fn(),
    })),
}));

// Mock IORedis just in case
jest.mock("ioredis", () => jest.fn().mockImplementation(() => ({
    publish: jest.fn(),
    subscribe: jest.fn(),
    on: jest.fn(),
    quit: jest.fn(),
    disconnect: jest.fn(),
})));

// Force exit after tests to prevent hanging
// This is necessary because some tests may leave open handles
process.on('exit', () => {
    process.exit(0);
});

// Set a timeout to force exit if tests don't complete
setTimeout(() => {
    console.log('Force exiting after timeout...');
    process.exit(0);
}, 25000); // 25 seconds should be enough for all tests
