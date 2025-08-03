import React, { useState } from 'react';
import { Box, Card, CardContent, Grid, TextField, Button, Typography } from '@mui/material';
import { ResponsiveLine } from '@nivo/line';
import { ResponsiveBar } from '@nivo/bar';
import { useQuery } from '@tanstack/react-query';
import { chartTheme } from '../theme/chartTheme';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorAlert from '../components/ErrorAlert';

interface SimulationParams {
  arrivalRate: number;
  duration: number;
}

interface SimulationResult {
  arrival_rate: number;
  duration: number;
  time_intervals: number[];
  arrivals: number[];
  inter_arrival_times: number[];
  total_arrivals: number;
  mean_arrivals: number;
  variance: number;
}

interface ComparisonResult {
  poisson_arrivals: number[];
  random_arrivals: number[];
  time_intervals: number[];
  poisson_mean: number;
  random_mean: number;
  poisson_variance: number;
  random_variance: number;
}

const PoissonSimulation: React.FC = () => {
  const [params, setParams] = useState<SimulationParams>({
    arrivalRate: 5,
    duration: 30,
  });
  const [simId, setSimId] = useState<string | null>(null);

  // Query for simulation results
  const { data: simResults, isLoading: simLoading, error: simError } = useQuery<SimulationResult>({
    queryKey: ['poissonResults', simId],
    queryFn: async () => {
      if (!simId) return null;
      const response = await fetch(`http://127.0.0.1:8000/api/poisson/results/${simId}`);
      if (!response.ok) throw new Error('Failed to fetch simulation results');
      return response.json();
    },
    enabled: !!simId,
  });

  // Query for comparison results
  const { data: comparisonData, isLoading: compLoading, error: compError } = useQuery<ComparisonResult>({
    queryKey: ['poissonComparison', params],
    queryFn: async () => {
      const response = await fetch(
        `http://127.0.0.1:8000/api/poisson/compare?arrival_rate=${params.arrivalRate}&duration=${params.duration}`
      );
      if (!response.ok) throw new Error('Failed to fetch comparison data');
      return response.json();
    },
  });

  const handleSimulate = async () => {
    try {
      const response = await fetch(
        `http://127.0.0.1:8000/api/poisson/simulate?arrival_rate=${params.arrivalRate}&duration=${params.duration}`
      );
      if (!response.ok) throw new Error('Failed to start simulation');
      const data = await response.json();
      setSimId(data.simulation_id);
    } catch (error) {
      console.error('Simulation error:', error);
    }
  };

  if (simLoading || compLoading) return <LoadingSpinner />;
  if (simError || compError) return <ErrorAlert error={simError || compError} />;

  return (
    <Box p={3}>
      <Typography variant="h4" gutterBottom sx={{mt:-6,mb:3,textAlign:"center"}}>
        Poisson Process Simulation
      </Typography>

      <Grid container spacing={3}>
        <Grid item xs={12} md={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Simulation Parameters
              </Typography>
              <Box display="flex" flexDirection="column" gap={2}>
                <TextField
                  label="Average Arrival Rate (λ)"
                  type="number"
                  value={params.arrivalRate}
                  onChange={(e) =>
                    setParams({ ...params, arrivalRate: parseFloat(e.target.value) || 0 })
                  }
                  inputProps={{ min: 0.1, step: 0.1 }}
                />
                <TextField
                  label="Duration (minutes)"
                  type="number"
                  value={params.duration}
                  onChange={(e) =>
                    setParams({ ...params, duration: parseInt(e.target.value) || 1 })
                  }
                  inputProps={{ min: 1, step: 1 }}
                />
                <Button variant="contained" onClick={handleSimulate}>
                  Run Simulation
                </Button>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {simResults && (
          <>
            <Grid item xs={12} md={12}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Incidents Over Time
                  </Typography>
                  <Box height={300}>
                    <ResponsiveLine
                      data={[
                        {
                          id: 'incidents',
                          data: simResults.time_intervals.map((t, i) => ({
                            x: t,
                            y: simResults.arrivals[i],
                          })),
                        },
                      ]}
                      margin={{ top: 20, right: 20, bottom: 50, left: 50 }}
                      xScale={{ type: 'linear' }}
                      yScale={{ type: 'linear', min: 0 }}
                      axisBottom={{ tickSize: 5, tickPadding: 5, tickRotation: 0, legend: 'Time (minutes)', legendOffset: 40 }}
                      axisLeft={{ tickSize: 5, tickPadding: 5, tickRotation: 0, legend: 'Number of Incidents', legendOffset: -40 }}
                      pointSize={4}
                      theme={chartTheme}
                    />
                  </Box>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} md={12}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Inter-arrival Time Distribution
                  </Typography>
                  <Box height={300}>
                    <ResponsiveBar
                      data={Array.from({ length: 10 }, (_, i) => {
                        const binStart = i * (Math.max(...simResults.inter_arrival_times) / 10);
                        const binEnd = (i + 1) * (Math.max(...simResults.inter_arrival_times) / 10);
                        const count = simResults.inter_arrival_times.filter(
                          (t) => t >= binStart && t < binEnd
                        ).length;
                        return {
                          bin: `${binStart.toFixed(1)}-${binEnd.toFixed(1)}`,
                          count,
                        };
                      })}
                      keys={['count']}
                      indexBy="bin"
                      margin={{ top: 20, right: 20, bottom: 50, left: 50 }}
                      padding={0.3}
                      axisBottom={{ tickSize: 5, tickPadding: 5, tickRotation: -45, legend: 'Inter-arrival Time (minutes)', legendOffset: 40 }}
                      axisLeft={{ tickSize: 5, tickPadding: 5, tickRotation: 0, legend: 'Frequency', legendOffset: -40 }}
                      theme={chartTheme}
                    />
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          </>
        )}

        {comparisonData && (
          <Grid item xs={12}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Poisson vs Random Arrivals
                </Typography>
                <Box height={300}>
                  <ResponsiveLine
                    data={[
                      {
                        id: 'Poisson',
                        data: comparisonData.time_intervals.map((t, i) => ({
                          x: t,
                          y: comparisonData.poisson_arrivals[i],
                        })),
                      },
                      {
                        id: 'Random',
                        data: comparisonData.time_intervals.map((t, i) => ({
                          x: t,
                          y: comparisonData.random_arrivals[i],
                        })),
                      },
                    ]}
                    margin={{ top: 20, right: 120, bottom: 50, left: 50 }}
                    xScale={{ type: 'linear' }}
                    yScale={{ type: 'linear', min: 0 }}
                    axisBottom={{ tickSize: 5, tickPadding: 5, tickRotation: 0, legend: 'Time (minutes)', legendOffset: 40 }}
                    axisLeft={{ tickSize: 5, tickPadding: 5, tickRotation: 0, legend: 'Number of Incidents', legendOffset: -40 }}
                    pointSize={4}
                    legends={[
                      {
                        anchor: 'right',
                        direction: 'column',
                        justify: false,
                        translateX: 100,
                        translateY: 0,
                        itemsSpacing: 0,
                        itemDirection: 'left-to-right',
                        itemWidth: 80,
                        itemHeight: 20,
                        symbolSize: 12,
                      },
                    ]}
                    theme={chartTheme}
                  />
                </Box>
                <Box mt={2}>
                  <Typography variant="body2">
                    Poisson Mean: {comparisonData.poisson_mean.toFixed(2)} | Variance: {comparisonData.poisson_variance.toFixed(2)}
                  </Typography>
                  <Typography variant="body2">
                    Random Mean: {comparisonData.random_mean.toFixed(2)} | Variance: {comparisonData.random_variance.toFixed(2)}
                  </Typography>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        )}
      </Grid>
    </Box>
  );
};

export default PoissonSimulation;
