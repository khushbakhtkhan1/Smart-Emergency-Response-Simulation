import { Box, Card, CardContent, Grid, Typography, CircularProgress } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { ResponsiveBar } from '@nivo/bar';
import { ResponsiveLine } from '@nivo/line';
import { ResponsivePie } from '@nivo/pie';
import { ResponsiveHeatMap } from '@nivo/heatmap';
import React from 'react';

interface ServiceMetrics {
  utilization: number;
  wait_time: number;
  service_time: number;
  queue_length: number;
}

interface QueueHistoryEntry {
  timestamp: string;
  medical: number;
  fire: number;
  police: number;
}

interface WaitTimeDistribution {
  min: number;
  max: number;
  mean: number;
  distribution: number[];
}

interface HeatmapData {
  heatmap: number[][];
  wait_time_bins: number[];
  queue_length_bins: number[];
}

interface QueueData {
  services: {
    medical: ServiceMetrics;
    fire: ServiceMetrics;
    police: ServiceMetrics;
  };
  overall: {
    average_wait_time: number;
    average_service_time: number;
    utilization_rate: number;
    total_queue_length: number;
  };
  queue_history: QueueHistoryEntry[];
  wait_time_distribution: {
    medical: WaitTimeDistribution;
    fire: WaitTimeDistribution;
    police: WaitTimeDistribution;
  };
  incident_volume: {
    medical: number;
    fire: number;
    police: number;
  };
  wait_time_heatmap: {
    medical: HeatmapData;
    fire: HeatmapData;
    police: HeatmapData;
  };
}

const fetchQueueData = async (): Promise<QueueData> => {
  const response = await fetch('http://127.0.0.1:8000/api/queue-analysis');
  if (!response.ok) {
    throw new Error('Failed to fetch queue data');
  }
  return response.json();
};

export default function QueueAnalysis() {
  const { data, isLoading, error } = useQuery({
    queryKey: ['queueAnalysis'],
    queryFn: fetchQueueData,
    refetchInterval: 5000
  });

  // Transform data for bar chart
  const barData = React.useMemo(() => {
    if (!data?.services) return [];
    return Object.entries(data.services).map(([service, metrics]) => ({
      service: service.charAt(0).toUpperCase() + service.slice(1),
      'Wait Time': Number(metrics.wait_time.toFixed(1)),
      'Service Time': Number(metrics.service_time.toFixed(1)),
      'Queue Length': metrics.queue_length,
      'Utilization': Number((metrics.utilization * 100).toFixed(1))
    }));
  }, [data?.services]);

  const queueHistoryData = React.useMemo(() => {
    const defaultData = [
      { id: 'Medical', data: [{ x: new Date().toLocaleTimeString(), y: 0 }] },
      { id: 'Fire', data: [{ x: new Date().toLocaleTimeString(), y: 0 }] },
      { id: 'Police', data: [{ x: new Date().toLocaleTimeString(), y: 0 }] },
    ];

    if (!data?.queue_history?.length) return defaultData;

    return [
      {
        id: 'Medical',
        data: data.queue_history.map((entry) => ({
          x: new Date(entry.timestamp).toLocaleTimeString(),
          y: entry.medical ?? 0,
        })),
      },
      {
        id: 'Fire',
        data: data.queue_history.map((entry) => ({
          x: new Date(entry.timestamp).toLocaleTimeString(),
          y: entry.fire ?? 0,
        })),
      },
      {
        id: 'Police',
        data: data.queue_history.map((entry) => ({
          x: new Date(entry.timestamp).toLocaleTimeString(),
          y: entry.police ?? 0,
        })),
      },
    ];
  }, [data?.queue_history]);

  const incidentVolumeData = React.useMemo(() => {
    const defaultData = [
      { id: 'medical', label: 'Medical', value: 0 },
      { id: 'fire', label: 'Fire', value: 0 },
      { id: 'police', label: 'Police', value: 0 },
    ];

    if (!data?.incident_volume) return defaultData;

    return Object.entries(data.incident_volume).map(([type, count]) => ({
      id: type,
      label: type.charAt(0).toUpperCase() + type.slice(1),
      value: count || 0,
    }));
  }, [data?.incident_volume]);

  const [selectedService, setSelectedService] = React.useState<'medical' | 'fire' | 'police'>('medical');

  const waitTimeHeatmapData = React.useMemo(() => {
    const defaultData = Array.from({ length: 10 }, (_, i) => ({
      id: `${i}-${i + 1}`,
      data: Array.from({ length: 10 }, (_, j) => ({
        x: j.toString(),
        y: 0
      }))
    }));

    if (!data?.wait_time_heatmap?.[selectedService]) return defaultData;

    const heatmapData = data.wait_time_heatmap[selectedService];
    return heatmapData.wait_time_bins.slice(0, -1).map((_, i) => ({
      id: `${heatmapData.wait_time_bins[i].toFixed(1)}-${heatmapData.wait_time_bins[i + 1].toFixed(1)}`,
      data: heatmapData.queue_length_bins.slice(0, -1).map((_, j) => ({
        x: j.toString(),
        y: heatmapData.heatmap[i][j] || 0
      }))
    }));
  }, [data?.wait_time_heatmap, selectedService]);

  if (isLoading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" height="100vh">
        <CircularProgress />
      </Box>
    );
  }

  if (error || !data) {
    return (
      <Box p={3}>
        <Typography color="error">
          Error loading queue analysis data. Please try again later.
        </Typography>
      </Box>
    );
  }

  return (
    <Box p={3}>
      <Typography variant="h4" gutterBottom sx={{mt:-9,mb:3,textAlign:"center"}}>
        Queue Analysis
      </Typography>

      {/* Overall Metrics */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Average Wait Time
              </Typography>
              <Typography variant="h5">
                {data.overall.average_wait_time.toFixed(1)} min
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Average Service Time
              </Typography>
              <Typography variant="h5">
                {data.overall.average_service_time.toFixed(1)} min
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                System Utilization
              </Typography>
              <Typography variant="h5">
                {(data.overall.utilization_rate * 100).toFixed(1)}%
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Total Queue Length
              </Typography>
              <Typography variant="h5">
                {data.overall.total_queue_length}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Service Type Metrics */}
      <Grid container spacing={3}>
        {Object.entries(data.services).map(([service, metrics]) => (
          <Grid item xs={12} md={4} key={service}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  {service.charAt(0).toUpperCase() + service.slice(1)}
                </Typography>
                <Grid container spacing={2}>
                  <Grid item xs={6}>
                    <Typography color="textSecondary">Wait Time</Typography>
                    <Typography>{metrics.wait_time.toFixed(1)} min</Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography color="textSecondary">Service Time</Typography>
                    <Typography>{metrics.service_time.toFixed(1)} min</Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography color="textSecondary">Queue Length</Typography>
                    <Typography>{metrics.queue_length}</Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography color="textSecondary">Utilization</Typography>
                    <Typography>{(metrics.utilization * 100).toFixed(1)}%</Typography>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Comparison Chart */}
      <Card sx={{ mt: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Service Metrics Comparison
          </Typography>
          <Box height={400}>
            <ResponsiveBar
              data={barData}
              keys={['Wait Time', 'Service Time', 'Queue Length', 'Utilization']}
              indexBy="service"
              margin={{ top: 50, right: 130, bottom: 50, left: 60 }}
              padding={0.3}
              valueScale={{ type: 'linear' }}
              indexScale={{ type: 'band', round: true }}
              colors={{ scheme: 'nivo' }}
              borderColor={{ from: 'color', modifiers: [['darker', 1.6]] }}
              axisTop={null}
              axisRight={null}
              axisBottom={{
                tickSize: 5,
                tickPadding: 5,
                tickRotation: 0,
                legend: 'Service Type',
                legendPosition: 'middle',
                legendOffset: 32
              }}
              axisLeft={{
                tickSize: 5,
                tickPadding: 5,
                tickRotation: 0,
                legend: 'Value',
                legendPosition: 'middle',
                legendOffset: -40
              }}
              labelSkipWidth={12}
              labelSkipHeight={12}
              labelTextColor={{ from: 'color', modifiers: [['darker', 1.6]] }}
              legends={[
                {
                  dataFrom: 'keys',
                  anchor: 'bottom-right',
                  direction: 'column',
                  justify: false,
                  translateX: 120,
                  translateY: 0,
                  itemsSpacing: 2,
                  itemWidth: 100,
                  itemHeight: 20,
                  itemDirection: 'left-to-right',
                  itemOpacity: 0.85,
                  symbolSize: 20
                }
              ]}
              role="application"
              ariaLabel="Service metrics comparison"
              barAriaLabel={e => `${e.id}: ${e.formattedValue} in ${e.indexValue}`}
            />
          </Box>
        </CardContent>
      </Card>

      {/* New Visualizations */}
      <Grid container spacing={3} sx={{ mt: 3 }}>
        {/* Queue Length Over Time */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Queue Length Over Time
              </Typography>
              <Box height={400}>
                <ResponsiveLine
                  data={queueHistoryData}
                  margin={{ top: 20, right: 110, bottom: 50, left: 60 }}
                  xScale={{ type: 'point' }}
                  yScale={{ type: 'linear', min: 0, max: 'auto' }}
                  axisTop={null}
                  axisRight={null}
                  axisBottom={{
                    tickSize: 5,
                    tickPadding: 5,
                    tickRotation: -45,
                    legend: 'Time',
                    legendOffset: 40,
                    legendPosition: 'middle',
                  }}
                  axisLeft={{
                    tickSize: 5,
                    tickPadding: 5,
                    tickRotation: 0,
                    legend: 'Queue Length',
                    legendOffset: -40,
                    legendPosition: 'middle',
                  }}
                  pointSize={4}
                  pointColor={{ theme: 'background' }}
                  pointBorderWidth={2}
                  pointBorderColor={{ from: 'serieColor' }}
                  pointLabelYOffset={-12}
                  useMesh={true}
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
                      itemOpacity: 0.75,
                      symbolSize: 12,
                      symbolShape: 'circle',
                    },
                  ]}
                  theme={{
                    axis: {
                      ticks: {
                        text: {
                          fill: '#000000'
                        }
                      },
                      legend: {
                        text: {
                          fill: '#000000'
                        }
                      }
                    },
                    text: {
                      fill: '#000000'
                    }
                  }}
                />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Incident Volume by Service Type */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Incident Volume by Service Type
              </Typography>
              <Box height={400}>
                <ResponsivePie
                  data={incidentVolumeData}
                  margin={{ top: 40, right: 80, bottom: 80, left: 80 }}
                  innerRadius={0.5}
                  padAngle={0.7}
                  cornerRadius={3}
                  activeOuterRadiusOffset={8}
                  borderWidth={1}
                  borderColor={{ from: 'color', modifiers: [['darker', 0.2]] }}
                  arcLinkLabelsSkipAngle={10}
                  arcLinkLabelsTextColor="#000000"
                  arcLinkLabelsThickness={2}
                  arcLinkLabelsColor={{ from: 'color' }}
                  arcLabelsSkipAngle={10}
                  arcLabelsTextColor="#000000"
                  theme={{
                    axis: {
                      ticks: {
                        text: {
                          fill: '#ffffff'
                        }
                      },
                      legend: {
                        text: {
                          fill: '#ffffff'
                        }
                      }
                    },
                    text: {
                      fill: '#ffffff'
                    }
                  }}
                />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Wait Time vs Queue Length Heatmap */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                <Typography variant="h6">
                  Wait Time vs Queue Length
                </Typography>
                <Box sx={{ minWidth: 120 }}>
                  <select
                    value={selectedService}
                    onChange={(e) => setSelectedService(e.target.value as 'medical' | 'fire' | 'police')}
                    style={{
                      padding: '8px',
                      borderRadius: '4px',
                      backgroundColor: '#333',
                      color: 'white',
                      border: '1px solid #666'
                    }}
                  >
                    <option value="medical">Medical</option>
                    <option value="fire">Fire</option>
                    <option value="police">Police</option>
                  </select>
                </Box>
              </Box>
              <Box height={400}>
                <ResponsiveHeatMap
                  data={waitTimeHeatmapData}
                  margin={{ top: 60, right: 90, bottom: 60, left: 90 }}
                  valueFormat=">-.2s"
                  axisTop={{
                    tickSize: 5,
                    tickPadding: 5,
                    tickRotation: -45,
                    legend: '',
                    legendOffset: 46
                  }}
                  axisRight={null}
                  axisBottom={{
                    tickSize: 5,
                    tickPadding: 5,
                    tickRotation: 0,
                    legend: 'Queue Length',
                    legendPosition: 'middle',
                    legendOffset: 40
                  }}
                  axisLeft={{
                    tickSize: 5,
                    tickPadding: 5,
                    tickRotation: 0,
                    legend: 'Wait Time (minutes)',
                    legendPosition: 'middle',
                    legendOffset: -72
                  }}
                  colors={{
                    type: 'sequential',
                    scheme: 'blues'
                  }}
                  emptyColor="#333333"
                  borderColor={{ from: 'color', modifiers: [['darker', 0.6]] }}
                  labelTextColor={{ from: 'color', modifiers: [['darker', 3]] }}
                  legends={[
                    {
                      anchor: 'right',
                      translateX: 50,
                      translateY: 0,
                      length: 200,
                      thickness: 10,
                      direction: 'column',
                      tickPosition: 'after',
                      tickSize: 3,
                      tickSpacing: 4,
                      tickOverlap: false,
                      title: 'Frequency',
                      titleAlign: 'start',
                      titleOffset: 4
                    }
                  ]}
                  theme={{
                    axis: {
                      ticks: {
                        text: {
                          fill: '#000000'
                        }
                      },
                      legend: {
                        text: {
                          fill: '#000000'
                        }
                      }
                    },
                    text: {
                      fill: '#000000'
                    }
                  }}
                />
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}
