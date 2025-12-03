import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Param,
  Body,
  Query,
  Inject,
  HttpCode,
  HttpStatus,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';

// In a larger application, these DTOs, interfaces, and enums would be in separate files
// e.g., 'src/app/dto/portfolio.dto.ts', 'src/app/interfaces/portfolio.interface.ts'
// For the purpose of this self-contained file, they are defined here.

// --- Enums ---

export enum AssetClass {
  STOCK = 'stock',
  BOND = 'bond',
  ETF = 'etf',
  CRYPTO = 'crypto',
  MUTUAL_FUND = 'mutual_fund',
  CASH = 'cash',
  OTHER = 'other',
}

export enum PerformanceTimeframe {
  ONE_DAY = '1D',
  ONE_WEEK = '1W',
  ONE_MONTH = '1M',
  THREE_MONTHS = '3M',
  ONE_YEAR = '1Y',
  ALL = 'ALL',
}

// --- Interfaces (Data Models) ---

/**
 * Represents a single holding within an investment portfolio.
 */
export interface Holding {
  id: string;
  userId: string;
  symbol: string;
  name: string;
  quantity: number;
  averageCostBasis: number;
  currentPrice: number;
  marketValue: number;
  totalGainLoss: number;
  totalGainLossPercent: number;
  assetClass: AssetClass;
  lastUpdated: Date;
}

/**
 * Represents a summary of the entire portfolio's value and performance.
 */
export interface PortfolioSummary {
  totalValue: number;
  dayChange: number;
  dayChangePercent: number;
  totalGainLoss: number;
  totalGainLossPercent: number;
  lastUpdated: Date;
}

/**
 * Represents a single data point for portfolio performance over time.
 */
export interface PerformanceDataPoint {
  date: string; // ISO 8601 format
  value: number;
}

/**
 * Represents the historical performance of the portfolio.
 */
export interface PortfolioPerformance {
  timeframe: PerformanceTimeframe;
  dataPoints: PerformanceDataPoint[];
  startValue: number;
  endValue: number;
  change: number;
  changePercent: number;
}

/**
 * Represents the complete portfolio view for a user.
 */
export interface Portfolio {
  summary: PortfolioSummary;
  holdings: Holding[];
}

// --- DTOs (Data Transfer Objects) ---
// These require 'class-validator' and 'class-transformer' packages.
// npm install class-validator class-transformer

import {
  IsString,
  IsNotEmpty,
  IsNumber,
  IsPositive,
  IsDateString,
  IsEnum,
  IsOptional,
  MinLength,
  MaxLength,
} from 'class-validator';

export class CreateHoldingDto {
  @IsString()
  @IsNotEmpty()
  @MinLength(1)
  @MaxLength(10)
  symbol: string;

  @IsNumber()
  @IsPositive()
  quantity: number;

  @IsNumber()
  @IsPositive()
  purchasePrice: number;

  @IsDateString()
  purchaseDate: string;

  @IsEnum(AssetClass)
  assetClass: AssetClass;
}

export class UpdateHoldingDto {
  @IsOptional()
  @IsNumber()
  @IsPositive()
  quantity?: number;

  @IsOptional()
  @IsNumber()
  @IsPositive()
  averageCostBasis?: number;
}

export class PerformanceQueryDto {
    @IsEnum(PerformanceTimeframe)
    @IsOptional()
    timeframe: PerformanceTimeframe = PerformanceTimeframe.ONE_YEAR;
}

// --- Abstract Service (Dependency Inversion) ---

/**
 * Abstract class defining the contract for the PortfolioService.
 * The controller depends on this abstraction, not a concrete implementation.
 */
export abstract class PortfolioService {
  abstract getPortfolio(userId: string): Promise<Portfolio>;
  abstract getPortfolioSummary(userId: string): Promise<PortfolioSummary>;
  abstract getPortfolioHoldings(userId: string): Promise<Holding[]>;
  abstract getPortfolioPerformance(userId: string, timeframe: PerformanceTimeframe): Promise<PortfolioPerformance>;
  abstract addHolding(userId: string, createHoldingDto: CreateHoldingDto): Promise<Holding>;
  abstract updateHolding(userId: string, holdingId: string, updateHoldingDto: UpdateHoldingDto): Promise<Holding>;
  abstract removeHolding(userId: string, holdingId: string): Promise<void>;
}


// --- Controller ---

/**
 * Handles API requests related to user investment portfolios.
 * All routes are prefixed with '/portfolio'.
 */
@Controller('portfolio')
export class PortfolioController {
  constructor(
    @Inject(PortfolioService) private readonly portfolioService: PortfolioService,
  ) {}

  /**
   * Retrieves the complete portfolio for a user, including summary and holdings.
   * @param userId The unique identifier of the user.
   * @returns A promise that resolves to the user's complete portfolio.
   */
  @Get(':userId')
  async getPortfolio(@Param('userId') userId: string): Promise<Portfolio> {
    try {
      return await this.portfolioService.getPortfolio(userId);
    } catch (error) {
      // Assuming service throws a specific error for not found
      if (error.name === 'PortfolioNotFound') {
        throw new NotFoundException(`Portfolio for user with ID "${userId}" not found.`);
      }
      throw error; // Re-throw other errors to be handled by global exception filter
    }
  }

  /**
   * Retrieves a summary of the user's portfolio.
   * @param userId The unique identifier of the user.
   * @returns A promise that resolves to the portfolio summary.
   */
  @Get(':userId/summary')
  async getPortfolioSummary(@Param('userId') userId: string): Promise<PortfolioSummary> {
    try {
      return await this.portfolioService.getPortfolioSummary(userId);
    } catch (error) {
      if (error.name === 'PortfolioNotFound') {
        throw new NotFoundException(`Portfolio summary for user with ID "${userId}" not found.`);
      }
      throw error;
    }
  }

  /**
   * Retrieves all holdings for a user's portfolio.
   * @param userId The unique identifier of the user.
   * @returns A promise that resolves to an array of holdings.
   */
  @Get(':userId/holdings')
  async getPortfolioHoldings(@Param('userId') userId: string): Promise<Holding[]> {
    return this.portfolioService.getPortfolioHoldings(userId);
  }

  /**
   * Retrieves the historical performance of a user's portfolio.
   * @param userId The unique identifier of the user.
   * @param query DTO containing the timeframe for the performance data.
   * @returns A promise that resolves to the portfolio's performance data.
   */
  @Get(':userId/performance')
  async getPortfolioPerformance(
    @Param('userId') userId: string,
    @Query() query: PerformanceQueryDto,
  ): Promise<PortfolioPerformance> {
    return this.portfolioService.getPortfolioPerformance(userId, query.timeframe);
  }

  /**
   * Adds a new holding to a user's portfolio.
   * @param userId The unique identifier of the user.
   * @param createHoldingDto The data for the new holding.
   * @returns A promise that resolves to the newly created holding.
   */
  @Post(':userId/holdings')
  @HttpCode(HttpStatus.CREATED)
  async addHolding(
    @Param('userId') userId: string,
    @Body() createHoldingDto: CreateHoldingDto,
  ): Promise<Holding> {
    if (!createHoldingDto || Object.keys(createHoldingDto).length === 0) {
        throw new BadRequestException('Request body cannot be empty.');
    }
    return this.portfolioService.addHolding(userId, createHoldingDto);
  }

  /**
   * Updates an existing holding in a user's portfolio.
   * @param userId The unique identifier of the user.
   * @param holdingId The unique identifier of the holding to update.
   * @param updateHoldingDto The data to update on the holding.
   * @returns A promise that resolves to the updated holding.
   */
  @Put(':userId/holdings/:holdingId')
  async updateHolding(
    @Param('userId') userId: string,
    @Param('holdingId') holdingId: string,
    @Body() updateHoldingDto: UpdateHoldingDto,
  ): Promise<Holding> {
    if (!updateHoldingDto || Object.keys(updateHoldingDto).length === 0) {
        throw new BadRequestException('Request body must contain at least one field to update.');
    }
    try {
      return await this.portfolioService.updateHolding(userId, holdingId, updateHoldingDto);
    } catch (error) {
      if (error.name === 'HoldingNotFound') {
        throw new NotFoundException(`Holding with ID "${holdingId}" not found for user "${userId}".`);
      }
      throw error;
    }
  }

  /**
   * Removes a holding from a user's portfolio.
   * @param userId The unique identifier of the user.
   * @param holdingId The unique identifier of the holding to remove.
   */
  @Delete(':userId/holdings/:holdingId')
  @HttpCode(HttpStatus.NO_CONTENT)
  async removeHolding(
    @Param('userId') userId: string,
    @Param('holdingId') holdingId: string,
  ): Promise<void> {
    try {
      await this.portfolioService.removeHolding(userId, holdingId);
    } catch (error) {
      if (error.name === 'HoldingNotFound') {
        // We can choose to be idempotent: if it's already gone, that's a success.
        // Or we can throw a 404. Let's throw for clarity.
        throw new NotFoundException(`Holding with ID "${holdingId}" not found for user "${userId}".`);
      }
      throw error;
    }
  }
}