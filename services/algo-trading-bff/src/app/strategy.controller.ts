import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Param,
  Body,
  NotFoundException,
  HttpCode,
  HttpStatus,
  Injectable,
  ValidationPipe,
  ParseUUIDPipe,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiBody,
  ApiProperty,
  ApiPropertyOptional,
} from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsUUID,
  IsDateString,
  IsNumber,
  Min,
} from 'class-validator';
import { v4 as uuidv4 } from 'uuid';

// --- Data Transfer Objects (DTOs) ---
// In a larger application, these would be in separate files (e.g., src/app/dto/).

export class CreateStrategyDto {
  @ApiProperty({
    description: 'The name of the trading strategy.',
    example: 'Golden Cross SMA',
  })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({
    description: 'A detailed description of the strategy.',
    example:
      'A strategy that buys when the 50-day SMA crosses above the 200-day SMA.',
  })
  @IsString()
  @IsNotEmpty()
  description: string;

  @ApiProperty({
    description: 'The script or code for the strategy logic (e.g., JavaScript, Python).',
    example: 'function handleData(data) { /* ... strategy logic ... */ }',
  })
  @IsString()
  @IsNotEmpty()
  script: string;
}

export class UpdateStrategyDto {
  @ApiPropertyOptional({
    description: 'The new name of the trading strategy.',
    example: 'Golden Cross EMA',
  })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  name?: string;

  @ApiPropertyOptional({
    description: 'The new detailed description of the strategy.',
    example:
      'A strategy that buys when the 50-day EMA crosses above the 200-day EMA.',
  })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  description?: string;

  @ApiPropertyOptional({
    description: 'The new script or code for the strategy logic.',
    example: 'function handleData(data) { /* ... updated logic ... */ }',
  })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  script?: string;
}

export class BacktestRequestDto {
  @ApiProperty({
    description: 'The start date for the backtest in ISO 8601 format.',
    example: '2022-01-01T00:00:00Z',
  })
  @IsDateString()
  startDate: string;

  @ApiProperty({
    description: 'The end date for the backtest in ISO 8601 format.',
    example: '2023-01-01T00:00:00Z',
  })
  @IsDateString()
  endDate: string;

  @ApiProperty({
    description: 'The initial capital for the backtest.',
    example: 10000,
  })
  @IsNumber()
  @Min(1)
  initialCapital: number;

  @ApiProperty({
    description: 'The trading symbol to backtest against (e.g., a stock ticker).',
    example: 'AAPL',
  })
  @IsString()
  @IsNotEmpty()
  symbol: string;
}

// --- Entities ---
// Simplified representations of data models. In a real app, these would be
// decorated for an ORM like TypeORM or Prisma.

export class Strategy {
  @ApiProperty({ description: 'Unique identifier for the strategy', format: 'uuid' })
  id: string;

  @ApiProperty({ description: 'Name of the strategy' })
  name: string;

  @ApiProperty({ description: 'Detailed description of the strategy' })
  description: string;

  @ApiProperty({ description: 'The strategy implementation script' })
  script: string;

  @ApiProperty({ description: 'Timestamp of creation' })
  createdAt: Date;

  @ApiProperty({ description: 'Timestamp of last update' })
  updatedAt: Date;
}

export class BacktestResult {
  @ApiProperty({ description: 'Unique identifier for the backtest result', format: 'uuid' })
  id: string;

  @ApiProperty({ description: 'ID of the strategy that was backtested', format: 'uuid' })
  strategyId: string;

  @ApiProperty({ description: 'Start date of the backtest' })
  startDate: string;

  @ApiProperty({ description: 'End date of the backtest' })
  endDate: string;

  @ApiProperty({ description: 'Initial capital used' })
  initialCapital: number;

  @ApiProperty({ description: 'Capital at the end of the backtest' })
  finalCapital: number;

  @ApiProperty({ description: 'Total return percentage' })
  totalReturn: number;

  @ApiProperty({ description: 'Sharpe ratio of the strategy' })
  sharpeRatio: number;

  @ApiProperty({ description: 'Maximum drawdown percentage' })
  maxDrawdown: number;

  @ApiProperty({ description: 'Timestamp of when the backtest was run' })
  createdAt: Date;
}


// --- Service Layer ---
// In a real application, this service would interact with a database and a
// dedicated backtesting engine. This is a mock for demonstration.

@Injectable()
export class StrategyService {
  private readonly strategies: Map<string, Strategy> = new Map();
  private readonly backtestResults: Map<string, BacktestResult> = new Map();

  constructor() {
    // Seed with some initial data for demonstration
    const sampleId = 'a1b2c3d4-e5f6-7890-1234-567890abcdef';
    this.strategies.set(sampleId, {
      id: sampleId,
      name: 'Sample SMA Crossover',
      description: 'A simple moving average crossover strategy.',
      script: 'console.log("run strategy");',
      createdAt: new Date(),
      updatedAt: new Date(),
    });
  }

  async create(createStrategyDto: CreateStrategyDto): Promise<Strategy> {
    const newStrategy: Strategy = {
      id: uuidv4(),
      ...createStrategyDto,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.strategies.set(newStrategy.id, newStrategy);
    return newStrategy;
  }

  async findAll(): Promise<Strategy[]> {
    return Array.from(this.strategies.values());
  }

  async findOne(id: string): Promise<Strategy | undefined> {
    return this.strategies.get(id);
  }

  async update(id: string, updateStrategyDto: UpdateStrategyDto): Promise<Strategy | undefined> {
    const existingStrategy = this.strategies.get(id);
    if (!existingStrategy) {
      return undefined;
    }
    const updatedStrategy = {
      ...existingStrategy,
      ...updateStrategyDto,
      updatedAt: new Date(),
    };
    this.strategies.set(id, updatedStrategy);
    return updatedStrategy;
  }

  async remove(id: string): Promise<boolean> {
    return this.strategies.delete(id);
  }

  async runBacktest(id: string, backtestRequest: BacktestRequestDto): Promise<BacktestResult> {
    const strategy = await this.findOne(id);
    if (!strategy) {
      throw new NotFoundException(`Strategy with ID "${id}" not found`);
    }
    // In a real application, this would trigger a complex, potentially long-running job.
    // Here, we'll just simulate a result.
    const finalCapital = backtestRequest.initialCapital * (1 + Math.random() * 0.5 - 0.1);
    const result: BacktestResult = {
      id: uuidv4(),
      strategyId: id,
      ...backtestRequest,
      finalCapital,
      totalReturn: (finalCapital - backtestRequest.initialCapital) / backtestRequest.initialCapital,
      sharpeRatio: Math.random() * 2,
      maxDrawdown: Math.random() * 0.2,
      createdAt: new Date(),
    };
    this.backtestResults.set(result.id, result);
    return result;
  }

  async getBacktestResultsForStrategy(strategyId: string): Promise<BacktestResult[]> {
    return Array.from(this.backtestResults.values()).filter(r => r.strategyId === strategyId);
  }
}


// --- Controller Layer ---

@ApiTags('strategies')
@Controller('strategies')
export class StrategyController {
  constructor(private readonly strategyService: StrategyService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new trading strategy' })
  @ApiBody({ type: CreateStrategyDto })
  @ApiResponse({ status: 201, description: 'The strategy has been successfully created.', type: Strategy })
  @ApiResponse({ status: 400, description: 'Bad Request. Invalid input data.' })
  create(@Body(new ValidationPipe()) createStrategyDto: CreateStrategyDto): Promise<Strategy> {
    return this.strategyService.create(createStrategyDto);
  }

  @Get()
  @ApiOperation({ summary: 'Retrieve all trading strategies' })
  @ApiResponse({ status: 200, description: 'A list of all strategies.', type: [Strategy] })
  findAll(): Promise<Strategy[]> {
    return this.strategyService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Retrieve a single strategy by its ID' })
  @ApiParam({ name: 'id', description: 'Strategy UUID', type: 'string', format: 'uuid' })
  @ApiResponse({ status: 200, description: 'The requested strategy.', type: Strategy })
  @ApiResponse({ status: 404, description: 'Strategy not found.' })
  async findOne(@Param('id', ParseUUIDPipe) id: string): Promise<Strategy> {
    const strategy = await this.strategyService.findOne(id);
    if (!strategy) {
      throw new NotFoundException(`Strategy with ID "${id}" not found`);
    }
    return strategy;
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update an existing strategy' })
  @ApiParam({ name: 'id', description: 'Strategy UUID', type: 'string', format: 'uuid' })
  @ApiBody({ type: UpdateStrategyDto })
  @ApiResponse({ status: 200, description: 'The strategy has been successfully updated.', type: Strategy })
  @ApiResponse({ status: 404, description: 'Strategy not found.' })
  @ApiResponse({ status: 400, description: 'Bad Request. Invalid input data.' })
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body(new ValidationPipe()) updateStrategyDto: UpdateStrategyDto,
  ): Promise<Strategy> {
    const updatedStrategy = await this.strategyService.update(id, updateStrategyDto);
    if (!updatedStrategy) {
      throw new NotFoundException(`Strategy with ID "${id}" not found`);
    }
    return updatedStrategy;
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete a strategy' })
  @ApiParam({ name: 'id', description: 'Strategy UUID', type: 'string', format: 'uuid' })
  @ApiResponse({ status: 204, description: 'The strategy has been successfully deleted.' })
  @ApiResponse({ status: 404, description: 'Strategy not found.' })
  async remove(@Param('id', ParseUUIDPipe) id: string): Promise<void> {
    const deleted = await this.strategyService.remove(id);
    if (!deleted) {
      throw new NotFoundException(`Strategy with ID "${id}" not found`);
    }
  }

  @Post(':id/backtest')
  @ApiOperation({ summary: 'Run a backtest for a specific strategy' })
  @ApiParam({ name: 'id', description: 'Strategy UUID', type: 'string', format: 'uuid' })
  @ApiBody({ type: BacktestRequestDto })
  @ApiResponse({ status: 201, description: 'Backtest started successfully.', type: BacktestResult })
  @ApiResponse({ status: 404, description: 'Strategy not found.' })
  @ApiResponse({ status: 400, description: 'Bad Request. Invalid backtest parameters.' })
  async runBacktest(
    @Param('id', ParseUUIDPipe) id: string,
    @Body(new ValidationPipe()) backtestRequestDto: BacktestRequestDto,
  ): Promise<BacktestResult> {
    // In a real-world scenario, this might return a job ID and the process would be asynchronous.
    // For simplicity, we return the result directly.
    return this.strategyService.runBacktest(id, backtestRequestDto);
  }

  @Get(':id/backtest-results')
  @ApiOperation({ summary: 'Get all backtest results for a strategy' })
  @ApiParam({ name: 'id', description: 'Strategy UUID', type: 'string', format: 'uuid' })
  @ApiResponse({ status: 200, description: 'A list of backtest results.', type: [BacktestResult] })
  @ApiResponse({ status: 404, description: 'Strategy not found.' })
  async getBacktestResultsForStrategy(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<BacktestResult[]> {
    // First, ensure the strategy exists
    const strategy = await this.strategyService.findOne(id);
    if (!strategy) {
      throw new NotFoundException(`Strategy with ID "${id}" not found`);
    }
    return this.strategyService.getBacktestResultsForStrategy(id);
  }
}