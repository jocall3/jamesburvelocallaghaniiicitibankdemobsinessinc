import React, { createContext, useContext, useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Sphere, Html, Line } from '@react-three/drei';
import * as THREE from 'three';
import { AIContext, AIContextState, IAIContext, AIModelProvider, AIModelType, InteractionMode, DataPrivacyLevel, AILogLevel, AgentStatus } from '../../ai-context'; // Assuming ai-context.tsx is in a parent directory
import Card from '../../components/ui/Card'; // Assuming a reusable Card component
import { IconPlay, IconPause, IconFastForward, IconRewind, IconGlobe, IconFilter, IconGraph, IconInfoCircle, IconRefresh, IconLightBulb, IconShare, IconCpu, IconMemory, IconNetwork } from '../../components/ui/Icons'; // Assuming generic icon components

// Utility for formatting numbers
const formatNumber = (num: number, currency?: string) => {
    if (typeof num !== 'number') return 'N/A';
    const formatted = new Intl.NumberFormat('en-US', {
        notation: 'compact',
        compactDisplay: 'short',
        maximumFractionDigits: 1
    }).format(num);
    return currency ? `${formatted} ${currency}` : formatted;
};

// --- 3D Components ---

interface CountryData {
    id: string;
    name: string;
    latitude: number;
    longitude: number;
    gdp: number; // in trillions USD
    population: number; // in billions
    carbonEmissions: number; // in gigatons
    resourceOutput: { type: string; value: number }[];
    tradeFlows: { targetId: string; commodity: string; value: number }[]; // value in billions USD
    corruptionIndex: number; // 0-100
    stabilityIndex: number; // 0-100
    innovationScore: number; // 0-100
}

interface TradeRoute {
    id: string;
    source: THREE.Vector3;
    target: THREE.Vector3;
    value: number;
    commodity: string;
    curvePoints: THREE.Vector3[];
}

const getSphereCoords = (lat: number, lon: number, radius: number) => {
    const latRad = lat * (Math.PI / 180);
    const lonRad = -lon * (Math.PI / 180); // Negative for East longitude to match R3F's right-handed system for front-facing
    const x = radius * Math.cos(latRad) * Math.cos(lonRad);
    const y = radius * Math.sin(latRad);
    const z = radius * Math.cos(latRad) * Math.sin(lonRad);
    return new THREE.Vector3(x, y, z);
};

const GlobeMesh: React.FC<{ simulationData: { countries: CountryData[]; routes: TradeRoute[] }; activeDataLayer: string; currentTime: number; globeRef: React.RefObject<THREE.Group> }> = ({ simulationData, activeDataLayer, currentTime, globeRef }) => {
    const sphereRadius = 1;
    const { countries, routes } = simulationData;

    useFrame((state) => {
        if (globeRef.current) {
            globeRef.current.rotation.y += 0.0005; // Gentle continuous rotation
        }
    });

    const getColor = (country: CountryData) => {
        switch (activeDataLayer) {
            case 'gdp':
                // Scale GDP from (e.g., 0.1T to 25T) to a color gradient
                const gdpNorm = Math.min(1, Math.max(0, country.gdp / 25)); // Normalize to 0-1 based on max GDP of 25T
                return new THREE.Color().lerpColors(new THREE.Color('orange'), new THREE.Color('green'), gdpNorm);
            case 'population':
                const popNorm = Math.min(1, Math.max(0, country.population / 1.5)); // Max pop 1.5B (for largest countries)
                return new THREE.Color().lerpColors(new THREE.Color('yellow'), new THREE.Color('red'), popNorm);
            case 'carbonEmissions':
                const co2Norm = Math.min(1, Math.max(0, country.carbonEmissions / 15)); // Max 15Gt
                return new THREE.Color().lerpColors(new THREE.Color('white'), new THREE.Color('purple'), co2Norm);
            case 'corruptionIndex':
                const corrNorm = Math.min(1, Math.max(0, country.corruptionIndex / 100)); // 0-100 index
                return new THREE.Color().lerpColors(new THREE.Color('cyan'), new THREE.Color('magenta'), corrNorm);
            case 'stabilityIndex':
                const stabNorm = Math.min(1, Math.max(0, country.stabilityIndex / 100)); // 0-100 index
                return new THREE.Color().lerpColors(new THREE.Color('red'), new THREE.Color('lightgreen'), stabNorm);
            case 'innovationScore':
                const innovNorm = Math.min(1, Math.max(0, country.innovationScore / 100)); // 0-100 index
                return new THREE.Color().lerpColors(new THREE.Color('gray'), new THREE.Color('blue'), innovNorm);
            default:
                return new THREE.Color('lightgray');
        }
    };

    const CountryMarkers: React.FC<{ countries: CountryData[]; getCountryColor: (c: CountryData) => THREE.Color; countryPositions: Map<string, THREE.Vector3> }> = ({ countries, getCountryColor, countryPositions }) => (
        <>
            {countries.map(country => {
                const position = countryPositions.get(country.id);
                if (!position) return null;
                const markerSize = 0.005 + (country.population / 5000000000) * 0.01; // Scale by population
                return (
                    <mesh key={country.id} position={position} scale={[markerSize, markerSize, markerSize]}>
                        <sphereGeometry args={[1, 16, 16]} />
                        <meshBasicMaterial color={getCountryColor(country)} transparent opacity={0.8} />
                        <Html distanceFactor={10}>
                            <div className="text-xs text-white bg-black bg-opacity-50 p-1 rounded min-w-[80px] text-center" style={{ transform: 'translate(-50%, -100%)' }}>
                                <strong>{country.name}</strong><br />
                                {activeDataLayer === 'gdp' && `GDP: ${formatNumber(country.gdp, 'T USD')}`}
                                {activeDataLayer === 'population' && `Pop: ${formatNumber(country.population, 'B')}`}
                                {activeDataLayer === 'carbonEmissions' && `CO2: ${formatNumber(country.carbonEmissions, 'Gt')}`}
                                {activeDataLayer === 'corruptionIndex' && `Corr: ${country.corruptionIndex.toFixed(0)}`}
                                {activeDataLayer === 'stabilityIndex' && `Stab: ${country.stabilityIndex.toFixed(0)}`}
                                {activeDataLayer === 'innovationScore' && `Innov: ${country.innovationScore.toFixed(0)}`}
                            </div>
                        </Html>
                    </mesh>
                );
            })}
        </>
    );

    const countryPositions = useMemo(() => {
        const map = new Map<string, THREE.Vector3>();
        countries.forEach(c => {
            map.set(c.id, getSphereCoords(c.latitude, c.longitude, sphereRadius));
        });
        return map;
    }, [countries, sphereRadius]);

    const TradeRouteLines: React.FC<{ routes: TradeRoute[]; countryPositions: Map<string, THREE.Vector3> }> = ({ routes, countryPositions }) => (
        <>
            {routes.map(route => {
                const sourceCountry = countries.find(c => c.id === route.source);
                const targetCountry = countries.find(c => c.id === route.target);

                if (!sourceCountry || !targetCountry) return null;

                const startPoint = countryPositions.get(sourceCountry.id);
                const endPoint = countryPositions.get(targetCountry.id);

                if (!startPoint || !endPoint) return null;

                // Create a curve to represent the trade route, arching slightly outwards
                const midPoint = new THREE.Vector3().addVectors(startPoint, endPoint).multiplyScalar(0.5);
                const normal = new THREE.Vector3().crossVectors(startPoint, endPoint).normalize();
                const midHeight = midPoint.length() + 0.3; // Make the curve arch higher
                const curvePoint = new THREE.Vector3().copy(midPoint).normalize().multiplyScalar(midHeight);

                const curve = new THREE.QuadraticBezierCurve3(startPoint, curvePoint, endPoint);
                const points = curve.getPoints(50); // Get 50 points for the curve

                const color = new THREE.Color().lerpColors(new THREE.Color('blue'), new THREE.Color('green'), Math.min(1, route.value / 100)); // Scale color by trade value
                const width = Math.max(0.001, Math.min(0.008, route.value / 200)); // Scale line width by trade value

                return (
                    <Line
                        key={route.id}
                        points={points}
                        color={color}
                        lineWidth={width}
                        transparent
                        opacity={0.6 + Math.sin(currentTime * 0.1) * 0.1} // Pulsating effect
                        segments
                        dashed={false}
                    >
                        {/* Optional: Add HTML label for trade route on hover */}
                        <Html position={curvePoint.clone().multiplyScalar(1.05)} distanceFactor={10}>
                            <div className="text-[10px] text-white bg-black bg-opacity-70 p-1 rounded pointer-events-none whitespace-nowrap opacity-0 hover:opacity-100 transition-opacity duration-200" style={{ transform: 'translate(-50%, -100%)' }}>
                                {sourceCountry.name} ↔ {targetCountry.name}<br />
                                {route.commodity}: {formatNumber(route.value, 'B USD')}
                            </div>
                        </Html>
                    </Line>
                );
            })}
        </>
    );


    return (
        <group ref={globeRef}>
            {/* Base Globe */}
            <Sphere args={[sphereRadius, 64, 64]}>
                <meshPhongMaterial color="#2193b0" specular="#999" shininess={100} wireframe={false} />
            </Sphere>

            {/* Ocean texture / color */}
            <Sphere args={[sphereRadius * 0.99, 64, 64]} >
                <meshBasicMaterial color="#1a5276" side={THREE.BackSide} />
            </Sphere>

            {/* Cloud layer (semi-transparent) */}
            <Sphere args={[sphereRadius * 1.01, 64, 64]}>
                <meshPhongMaterial color="white" transparent opacity={0.2} depthWrite={false} />
            </Sphere>

            <CountryMarkers countries={countries} getCountryColor={getColor} countryPositions={countryPositions} />
            {activeDataLayer === 'tradeFlows' && <TradeRouteLines routes={routes} countryPositions={countryPositions} />}
        </group>
    );
};

// --- Main Application View ---

export const WeaverPage: React.FC = () => {
    const aiContext = useContext(AIContext);
    if (!aiContext) {
        throw new Error("WeaverPage must be used within an AIContextProvider");
    }

    const { state, initializeAIContext, generateText, predictTimeSeries, callAdvancedAIAPI, publishAIEvent, subscribeToAIEvents, updateGlobalConfiguration } = aiContext;

    const [simulationTime, setSimulationTime] = useState(0);
    const [isPlaying, setIsPlaying] = useState(false);
    const [simulationSpeed, setSimulationSpeed] = useState(1); // 1x, 2x, etc.
    const [activeDataLayer, setActiveDataLayer] = useState<'gdp' | 'population' | 'carbonEmissions' | 'tradeFlows' | 'corruptionIndex' | 'stabilityIndex' | 'innovationScore'>('gdp');
    const [currentYear, setCurrentYear] = useState(2020);
    const [aiInsights, setAiInsights] = useState<string[]>([]);
    const [isGeneratingInsights, setIsGeneratingInsights] = useState(false);
    const [simulationData, setSimulationData] = useState<{ countries: CountryData[]; routes: TradeRoute[] }>({ countries: [], routes: [] });
    const [aiContextInitialized, setAiContextInitialized] = useState(false);

    const globeRef = useRef<THREE.Group>(null);
    const lastUpdateTimestamp = useRef(performance.now());
    const animationFrameId = useRef<number | null>(null);

    // Initial dummy country data
    const initialCountries: CountryData[] = useMemo(() => [
        { id: 'USA', name: 'USA', latitude: 37.0902, longitude: -95.7129, gdp: 23.0, population: 0.33, carbonEmissions: 5.2, resourceOutput: [{ type: 'oil', value: 18 }], tradeFlows: [], corruptionIndex: 70, stabilityIndex: 85, innovationScore: 90 },
        { id: 'CHN', name: 'China', latitude: 35.8617, longitude: 104.1954, gdp: 17.7, population: 1.44, carbonEmissions: 10.5, resourceOutput: [{ type: 'coal', value: 3.8 }], tradeFlows: [], corruptionIndex: 40, stabilityIndex: 75, innovationScore: 80 },
        { id: 'IND', name: 'India', latitude: 20.5937, longitude: 78.9629, gdp: 3.2, population: 1.39, carbonEmissions: 2.7, resourceOutput: [{ type: 'iron_ore', value: 0.2 }], tradeFlows: [], corruptionIndex: 35, stabilityIndex: 60, innovationScore: 65 },
        { id: 'DEU', name: 'Germany', latitude: 51.1657, longitude: 10.4515, gdp: 4.2, population: 0.08, carbonEmissions: 0.7, resourceOutput: [{ type: 'machinery', value: 2.5 }], tradeFlows: [], corruptionIndex: 80, stabilityIndex: 90, innovationScore: 88 },
        { id: 'JPN', name: 'Japan', latitude: 36.2048, longitude: 138.2529, gdp: 4.9, population: 0.12, carbonEmissions: 1.1, resourceOutput: [{ type: 'electronics', value: 1.8 }], tradeFlows: [], corruptionIndex: 75, stabilityIndex: 92, innovationScore: 89 },
        { id: 'BRA', name: 'Brazil', latitude: -14.235, longitude: -51.9253, gdp: 1.6, population: 0.21, carbonEmissions: 0.5, resourceOutput: [{ type: 'soy', value: 0.1 }], tradeFlows: [], corruptionIndex: 28, stabilityIndex: 50, innovationScore: 55 },
        { id: 'AUS', name: 'Australia', latitude: -25.2744, longitude: 133.7751, gdp: 1.5, population: 0.026, carbonEmissions: 0.4, resourceOutput: [{ type: 'minerals', value: 0.3 }], tradeFlows: [], corruptionIndex: 78, stabilityIndex: 90, innovationScore: 85 },
        { id: 'CAN', name: 'Canada', latitude: 56.1304, longitude: -106.3468, gdp: 2.0, population: 0.038, carbonEmissions: 0.7, resourceOutput: [{ type: 'timber', value: 0.15 }], tradeFlows: [], corruptionIndex: 74, stabilityIndex: 88, innovationScore: 87 },
        { id: 'GBR', name: 'UK', latitude: 55.3781, longitude: -3.436, gdp: 3.1, population: 0.067, carbonEmissions: 0.3, resourceOutput: [{ type: 'services', value: 2.0 }], tradeFlows: [], corruptionIndex: 72, stabilityIndex: 87, innovationScore: 86 },
        { id: 'RUS', name: 'Russia', latitude: 61.524, longitude: 105.3188, gdp: 1.8, population: 0.14, carbonEmissions: 1.7, resourceOutput: [{ type: 'gas', value: 0.5 }], tradeFlows: [], corruptionIndex: 29, stabilityIndex: 45, innovationScore: 60 },
    ], []);

    const initialRoutes = useMemo(() => {
        const countriesMap = new Map(initialCountries.map(c => [c.id, c]));
        const routes: TradeRoute[] = [
            { id: 'usa-chn-elec', source: 'USA', target: 'CHN', commodity: 'Electronics', value: 50 },
            { id: 'chn-usa-goods', source: 'CHN', target: 'USA', commodity: 'Manufactured Goods', value: 120 },
            { id: 'deu-usa-cars', source: 'DEU', target: 'USA', commodity: 'Automobiles', value: 40 },
            { id: 'usa-jpn-tech', source: 'USA', target: 'JPN', commodity: 'Technology', value: 30 },
            { id: 'jpn-ind-mach', source: 'JPN', target: 'IND', commodity: 'Machinery', value: 25 },
            { id: 'bra-chn-agri', source: 'BRA', target: 'CHN', commodity: 'Agricultural Products', value: 70 },
            { id: 'aus-ind-minerals', source: 'AUS', target: 'IND', commodity: 'Minerals', value: 35 },
            { id: 'can-usa-oil', source: 'CAN', target: 'USA', commodity: 'Oil', value: 60 },
            { id: 'gbr-deu-services', source: 'GBR', target: 'DEU', commodity: 'Financial Services', value: 45 },
            { id: 'rus-deu-gas', source: 'RUS', target: 'DEU', commodity: 'Natural Gas', value: 90 },
        ];
        return routes.map(route => {
            const source = countriesMap.get(route.source as any);
            const target = countriesMap.get(route.target as any);
            if (!source || !target) return route;
            return {
                ...route,
                source: getSphereCoords(source.latitude, source.longitude, 1),
                target: getSphereCoords(target.latitude, target.longitude, 1),
                curvePoints: [] // Placeholder, will be generated in GlobeMesh
            } as TradeRoute;
        });
    }, [initialCountries]);

    useEffect(() => {
        setSimulationData({ countries: initialCountries, routes: initialRoutes });
    }, [initialCountries, initialRoutes]);

    // Initialize AI Context on component mount
    useEffect(() => {
        if (!aiContextInitialized) {
            initializeAIContext().then(() => {
                setAiContextInitialized(true);
                // Set initial AIContext configs relevant to Weaver
                updateGlobalConfiguration({
                    developerMode: true,
                    resourceAllocationStrategy: 'performance-optimized-for-3d',
                    defaultLanguage: 'en-US',
                });
                subscribeToAIEvents('context_initialized', (event) => {
                    console.log('Weaver: AI Context Initialized Event:', event);
                });
                subscribeToAIEvents('error', (event) => {
                    console.error('Weaver: AI Context Error Event:', event);
                    setAiInsights(prev => [...prev, `System Error: ${event.payload.message}`]);
                });
                publishAIEvent('weaver_app_loaded', { message: 'Weaver page successfully loaded and requested AI context initialization.' });
            }).catch(e => {
                console.error("Failed to initialize AI context for Weaver:", e);
                setAiInsights(prev => [...prev, `Failed to initialize AI brain: ${e.message}`]);
            });
        }
    }, [aiContextInitialized, initializeAIContext, updateGlobalConfiguration, publishAIEvent, subscribeToAIEvents]);


    // Simulation loop
    const animateSimulation = useCallback(() => {
        const now = performance.now();
        const delta = (now - lastUpdateTimestamp.current) / 1000; // seconds
        lastUpdateTimestamp.current = now;

        if (isPlaying) {
            setSimulationTime(prevTime => {
                const newTime = prevTime + delta * simulationSpeed;
                const newYear = 2020 + Math.floor(newTime / 10); // 10 seconds per year simulated
                setCurrentYear(newYear);

                // Update country data based on time (simplified simulation)
                setSimulationData(prevData => {
                    const updatedCountries = prevData.countries.map(country => {
                        // Simple linear/oscillating growth
                        const newGdp = country.gdp * (1 + 0.001 * simulationSpeed * Math.sin(newTime * 0.1));
                        const newPop = country.population * (1 + 0.0001 * simulationSpeed * Math.cos(newTime * 0.05));
                        const newCarbonEmissions = Math.max(0, country.carbonEmissions * (1 + 0.0005 * simulationSpeed * Math.sin(newTime * 0.08) - 0.0001)); // Slight reduction trend
                        const newCorruptionIndex = Math.max(0, Math.min(100, country.corruptionIndex + Math.sin(newTime * 0.2) * 0.1));
                        const newStabilityIndex = Math.max(0, Math.min(100, country.stabilityIndex + Math.cos(newTime * 0.15) * 0.1));
                        const newInnovationScore = Math.max(0, Math.min(100, country.innovationScore + Math.sin(newTime * 0.07) * 0.05));

                        return {
                            ...country,
                            gdp: parseFloat(newGdp.toFixed(2)),
                            population: parseFloat(newPop.toFixed(2)),
                            carbonEmissions: parseFloat(newCarbonEmissions.toFixed(2)),
                            corruptionIndex: parseFloat(newCorruptionIndex.toFixed(0)),
                            stabilityIndex: parseFloat(newStabilityIndex.toFixed(0)),
                            innovationScore: parseFloat(newInnovationScore.toFixed(0)),
                        };
                    });

                    // Simulate trade flow changes (e.g., based on GDP differences, events)
                    const updatedRoutes = prevData.routes.map(route => {
                        const newTradeValue = route.value * (1 + 0.0005 * simulationSpeed * Math.sin(newTime * 0.15));
                        return { ...route, value: parseFloat(newTradeValue.toFixed(2)) };
                    });

                    return { countries: updatedCountries, routes: updatedRoutes };
                });

                return newTime;
            });
        }
        animationFrameId.current = requestAnimationFrame(animateSimulation);
    }, [isPlaying, simulationSpeed]);

    useEffect(() => {
        animationFrameId.current = requestAnimationFrame(animateSimulation);
        return () => {
            if (animationFrameId.current) {
                cancelAnimationFrame(animationFrameId.current);
            }
        };
    }, [animateSimulation]);

    const handlePlayPause = () => setIsPlaying(!isPlaying);
    const handleSpeedChange = (speed: number) => setSimulationSpeed(speed);
    const handleDataLayerChange = (layer: typeof activeDataLayer) => setActiveDataLayer(layer);
    const handleReset = useCallback(() => {
        setIsPlaying(false);
        setSimulationTime(0);
        setCurrentYear(2020);
        setSimulationSpeed(1);
        setSimulationData({ countries: initialCountries, routes: initialRoutes });
        setAiInsights([]);
        publishAIEvent('weaver_simulation_reset', { message: 'Simulation reset to initial state.' });
    }, [initialCountries, initialRoutes, publishAIEvent]);

    const generateAIInsights = useCallback(async () => {
        setIsGeneratingInsights(true);
        setAiInsights(prev => [...prev, "Generating AI insights..."]);
        publishAIEvent('weaver_ai_insights_request', { layer: activeDataLayer, year: currentYear });

        try {
            const activeCountries = simulationData.countries;
            const topGdpCountry = [...activeCountries].sort((a, b) => b.gdp - a.gdp)[0];
            const highestEmissionsCountry = [...activeCountries].sort((a, b) => b.carbonEmissions - a.carbonEmissions)[0];
            const lowestStabilityCountry = [...activeCountries].sort((a, b) => a.stabilityIndex - b.stabilityIndex)[0];
            const highestInnovationCountry = [...activeCountries].sort((a, b) => b.innovationScore - a.innovationScore)[0];
            const averageGDP = activeCountries.reduce((sum, c) => sum + c.gdp, 0) / activeCountries.length;

            const prompt = `Analyze the current global economic simulation data for the year ${currentYear}:
            - Top GDP: ${topGdpCountry.name} (${formatNumber(topGdpCountry.gdp, 'T USD')})
            - Highest Carbon Emissions: ${highestEmissionsCountry.name} (${formatNumber(highestEmissionsCountry.carbonEmissions, 'Gt')})
            - Lowest Stability Index: ${lowestStabilityCountry.name} (${lowestStabilityCountry.stabilityIndex.toFixed(0)})
            - Highest Innovation Score: ${highestInnovationCountry.name} (${highestInnovationCountry.innovationScore.toFixed(0)})
            - Average GDP: ${formatNumber(averageGDP, 'T USD')}

            Provide a concise summary of the key trends and potential future implications based on this data. Highlight any emerging risks or opportunities. Keep it under 200 words.`;

            const response = await generateText(prompt, { temperature: 0.8 });
            if (response && response.text) {
                setAiInsights(prev => [...prev.filter(i => i !== "Generating AI insights..."), `Year ${currentYear} Global Insights:\n${response.text}`]);
                publishAIEvent('weaver_ai_insights_generated', { year: currentYear, insights: response.text.substring(0, 100) });
            } else {
                setAiInsights(prev => [...prev.filter(i => i !== "Generating AI insights..."), "Failed to get insights from AI."]);
                publishAIEvent('weaver_ai_insights_failed', { reason: 'No text in response' });
            }
        } catch (error: any) {
            console.error("Error generating AI insights:", error);
            setAiInsights(prev => [...prev.filter(i => i !== "Generating AI insights..."), `Error fetching insights: ${error.message}`]);
            publishAIEvent('weaver_ai_insights_failed', { reason: error.message });
        } finally {
            setIsGeneratingInsights(false);
        }
    }, [currentYear, simulationData, generateText, activeDataLayer, publishAIEvent]);

    const generatePredictiveAnalysis = useCallback(async () => {
        setIsGeneratingInsights(true);
        setAiInsights(prev => [...prev, "Generating predictive analysis..."]);
        publishAIEvent('weaver_predictive_analysis_request', { layer: activeDataLayer, year: currentYear });

        try {
            // For a real scenario, this would involve sending structured historical data to the AI.
            // Here, we'll mock some data and use predictTimeSeries
            const currentGdpSeries = simulationData.countries.map(c => c.gdp);
            const forecastHorizon = 5; // Predict 5 steps into the future (e.g., 5 years)

            const predictionResult = await predictTimeSeries(currentGdpSeries, forecastHorizon);

            const prompt = `Based on current trends and a ${forecastHorizon}-step time series prediction of global GDP (mock data: ${predictionResult.prediction.map(p => formatNumber(p, 'T USD')).join(', ')}), what are the most likely economic shifts by year ${currentYear + forecastHorizon}? Focus on resource demand and environmental impact.`;
            const response = await generateText(prompt, { temperature: 0.9 });

            if (response && response.text) {
                setAiInsights(prev => [...prev.filter(i => i !== "Generating predictive analysis..."), `Year ${currentYear} Predictive Analysis (${currentYear + forecastHorizon}):\n${response.text}`]);
                publishAIEvent('weaver_predictive_analysis_generated', { year: currentYear, forecast: currentYear + forecastHorizon, insights: response.text.substring(0, 100) });
            } else {
                setAiInsights(prev => [...prev.filter(i => i !== "Generating predictive analysis..."), "Failed to get predictive analysis from AI."]);
                publishAIEvent('weaver_predictive_analysis_failed', { reason: 'No text in response' });
            }
        } catch (error: any) {
            console.error("Error generating predictive analysis:", error);
            setAiInsights(prev => [...prev.filter(i => i !== "Generating predictive analysis..."), `Error fetching predictive analysis: ${error.message}`]);
            publishAIEvent('weaver_predictive_analysis_failed', { reason: error.message });
        } finally {
            setIsGeneratingInsights(false);
        }
    }, [currentYear, simulationData, predictTimeSeries, generateText, activeDataLayer, publishAIEvent]);

    const contextLoading = state.isInitializing || !aiContextInitialized;

    return (
        <div className="flex h-screen bg-gray-900 text-gray-100 overflow-hidden">
            {/* Left Panel: Controls */}
            <div className="w-80 p-6 bg-gray-800 border-r border-gray-700 flex flex-col space-y-6 overflow-y-auto">
                <h1 className="text-2xl font-bold text-cyan-400 flex items-center space-x-2">
                    <IconGlobe className="h-6 w-6" /> <span>The Weaver</span>
                </h1>
                <p className="text-sm text-gray-400">
                    Explore the interactive global economic model, analyze data layers, and simulate future trends.
                    Leverage AI for deeper insights and predictive analysis.
                </p>

                {/* Simulation Controls */}
                <Card title="Simulation Controls" icon={<IconCpu />}>
                    <div className="space-y-4">
                        <div className="flex items-center space-x-2">
                            <button onClick={handlePlayPause} className="p-2 bg-cyan-600 rounded-full hover:bg-cyan-700 disabled:opacity-50" disabled={contextLoading}>
                                {isPlaying ? <IconPause className="h-5 w-5" /> : <IconPlay className="h-5 w-5" />}
                            </button>
                            <button onClick={handleReset} className="p-2 bg-gray-600 rounded-full hover:bg-gray-700 disabled:opacity-50" disabled={contextLoading}>
                                <IconRefresh className="h-5 w-5" />
                            </button>
                            <span className="text-lg font-semibold text-white ml-auto">Year: {currentYear}</span>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-400 mb-1">Simulation Speed</label>
                            <div className="flex space-x-2">
                                {[0.5, 1, 2, 5, 10].map(speed => (
                                    <button
                                        key={speed}
                                        onClick={() => handleSpeedChange(speed)}
                                        className={`px-3 py-1 text-sm rounded-md ${simulationSpeed === speed ? 'bg-blue-600 text-white' : 'bg-gray-700 hover:bg-gray-600'}`}
                                        disabled={contextLoading}
                                    >
                                        {speed}x
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                </Card>

                {/* Data Layers */}
                <Card title="Data Layers" icon={<IconFilter />}>
                    <div className="space-y-2">
                        {[
                            { key: 'gdp', label: 'GDP' },
                            { key: 'population', label: 'Population' },
                            { key: 'carbonEmissions', label: 'Carbon Emissions' },
                            { key: 'tradeFlows', label: 'Trade Flows' },
                            { key: 'corruptionIndex', label: 'Corruption Index' },
                            { key: 'stabilityIndex', label: 'Stability Index' },
                            { key: 'innovationScore', label: 'Innovation Score' },
                        ].map(layer => (
                            <div key={layer.key} className="flex items-center">
                                <input
                                    type="radio"
                                    id={layer.key}
                                    name="dataLayer"
                                    value={layer.key}
                                    checked={activeDataLayer === layer.key}
                                    onChange={() => handleDataLayerChange(layer.key as typeof activeDataLayer)}
                                    className="h-4 w-4 text-cyan-600 focus:ring-cyan-500 bg-gray-700 border-gray-600"
                                    disabled={contextLoading}
                                />
                                <label htmlFor={layer.key} className="ml-2 text-sm text-gray-300 cursor-pointer">{layer.label}</label>
                            </div>
                        ))}
                    </div>
                </Card>

                {/* AI Insights */}
                <Card title="AI Insights" icon={<IconLightBulb />}>
                    <div className="space-y-4">
                        <div className="flex space-x-2">
                            <button
                                onClick={generateAIInsights}
                                disabled={isGeneratingInsights || contextLoading}
                                className="flex-1 px-3 py-2 bg-purple-600 rounded-md hover:bg-purple-700 text-white text-sm disabled:opacity-50 flex items-center justify-center space-x-2"
                            >
                                {isGeneratingInsights ? <IconRefresh className="h-4 w-4 animate-spin" /> : <IconLightBulb className="h-4 w-4" />}
                                <span>{isGeneratingInsights ? 'Analyzing...' : 'Generate Insights'}</span>
                            </button>
                            <button
                                onClick={generatePredictiveAnalysis}
                                disabled={isGeneratingInsights || contextLoading}
                                className="flex-1 px-3 py-2 bg-indigo-600 rounded-md hover:bg-indigo-700 text-white text-sm disabled:opacity-50 flex items-center justify-center space-x-2"
                            >
                                {isGeneratingInsights ? <IconRefresh className="h-4 w-4 animate-spin" /> : <IconGraph className="h-4 w-4" />}
                                <span>{isGeneratingInsights ? 'Predicting...' : 'Predict Future'}</span>
                            </button>
                        </div>
                        <div className="mt-4 p-3 bg-gray-700 rounded-md text-sm max-h-40 overflow-y-auto">
                            {aiInsights.length === 0 ? (
                                <p className="text-gray-400">No insights yet. Generate some!</p>
                            ) : (
                                aiInsights.map((insight, index) => (
                                    <p key={index} className="mb-2 text-gray-300 last:mb-0">
                                        <span className="text-cyan-400 font-semibold">&gt;</span> {insight}
                                    </p>
                                ))
                            )}
                        </div>
                    </div>
                </Card>

                {/* System Status */}
                <Card title="System Status" icon={<IconInfoCircle />}>
                    <div className="text-xs space-y-1">
                        <p>AI Brain: {contextLoading ? <span className="text-yellow-500">Initializing...</span> : <span className="text-green-500">Online</span>}</p>
                        {state.error && <p className="text-red-500">Error: {state.error}</p>}
                        <p>Active Model: {state.activeModelId || 'N/A'}</p>
                        <p>Last AI Context Update: {state.lastUpdate ? new Date(state.lastUpdate).toLocaleTimeString() : 'N/A'}</p>
                    </div>
                </Card>
            </div>

            {/* Right Panel: 3D Visualization */}
            <div className="flex-1 relative">
                {contextLoading && (
                    <div className="absolute inset-0 flex items-center justify-center bg-gray-900 bg-opacity-90 z-10 text-white text-xl flex-col">
                        <IconRefresh className="h-10 w-10 animate-spin text-cyan-400 mb-4" />
                        <p>Initializing AI Brain and loading global model...</p>
                        <p className="text-sm text-gray-400 mt-2">This may take a few moments as AI systems spin up.</p>
                    </div>
                )}
                <Canvas camera={{ position: [0, 0, 3], fov: 75 }} className="bg-gradient-to-br from-gray-900 to-black">
                    <ambientLight intensity={0.5} />
                    <pointLight position={[10, 10, 10]} intensity={1} />
                    <pointLight position={[-10, -10, -10]} intensity={0.8} color="lightblue" />
                    <OrbitControls enablePan={true} enableZoom={true} enableRotate={true} />
                    {simulationData.countries.length > 0 && (
                        <GlobeMesh
                            simulationData={simulationData}
                            activeDataLayer={activeDataLayer}
                            currentTime={simulationTime}
                            globeRef={globeRef}
                        />
                    )}
                </Canvas>
            </div>
        </div>
    );
};

export default WeaverPage;