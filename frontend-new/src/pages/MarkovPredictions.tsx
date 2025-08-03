import { useState } from "react";
import {
  Box,
  Card,
  CardContent,
  Grid,
  Typography,
  CircularProgress,
  Slider,
} from "@mui/material";
import { useQuery } from "@tanstack/react-query";
import { ResponsiveHeatMap } from "@nivo/heatmap";
import { ResponsiveLine } from "@nivo/line";

interface MarkovPrediction {
  step: number;
  medical: number;
  fire: number;
  police: number;
}

interface MarkovData {
  current_state: string;
  transition_matrix: {
    [fromState: string]: {
      [toState: string]: number;
    };
  };
  predictions: MarkovPrediction[];
}

const fetchMarkovData = async (): Promise<MarkovData> => {
  const response = await fetch("http://127.0.0.1:8000/api/markov-predictions");
  if (!response.ok) {
    throw new Error("Failed to fetch Markov predictions");
  }
  return response.json();
};

const chartTheme = {
  axis: {
    ticks: {
      line: { stroke: "#888888" },
      text: { fill: "#888888" },
    },
    legend: { text: { fill: "#888888", fontWeight: "bold" } },
  },
  legends: {
    title: { text: { fill: "#888888", fontWeight: "bold" } },
  },
};

export default function MarkovPredictions() {
  const [selectedStep, setSelectedStep] = useState<number>(1);
  const { data, isLoading, error } = useQuery({
    queryKey: ["markovPredictions"],
    queryFn: fetchMarkovData,
    refetchInterval: 5000,
  });

  if (isLoading) {
    return (
      <Box
        display="flex"
        justifyContent="center"
        alignItems="center"
        height="100vh"
      >
        <CircularProgress />
      </Box>
    );
  }

  if (error || !data || !data.predictions || !data.transition_matrix) {
    return (
      <Box p={3}>
        <Typography color="error">
          Error loading Markov predictions. Please try again later.
        </Typography>
      </Box>
    );
  }

  // Transform transition matrix for heatmap
  const states = Object.keys(data.transition_matrix);
  const heatmapData = states.map((fromState) => ({
    id: fromState,
    data: states.map((toState) => ({
      x: toState,
      y: data.transition_matrix[fromState][toState] * 100, // Convert to percentage
      formattedValue: `${(data.transition_matrix[fromState][toState] * 100).toFixed(1)}%`
    }))
  }));

  // Get prediction data for selected step
  const selectedPrediction = data.predictions.find(
    (p) => p.step === selectedStep
  );

  // Transform predictions for line chart
  const lineData = states.map((state) => ({
    id: state.charAt(0).toUpperCase() + state.slice(1),
    data: data.predictions.map((pred) => ({
      x: pred.step,
      y: (pred as any)[state] || 0 // Using any type assertion as a temporary fix
    })).filter(point => !isNaN(point.y))
  }));

  return (
    <Box p={3} sx={{ width: "95vw", margin: 0, padding: 0 }}>
      <Typography variant="h4" gutterBottom sx={{mt:-6,mb:3,textAlign:"center"}}>
        Markov Predictions
      </Typography>

      {/* Current State */}
      <Card sx={{ mb: 3, width: "100%" }}>
        <CardContent>
          <Typography color="textSecondary" gutterBottom>
            Current State
          </Typography>
          <Typography variant="h5">
            {data.current_state.charAt(0).toUpperCase() +
              data.current_state.slice(1)}
          </Typography>
        </CardContent>
      </Card>

      {/* Step Selection */}
      <Card sx={{ mb: 3, width: "100%" }}>
        <CardContent>
          <Typography gutterBottom>Prediction Step</Typography>
          <Slider
            value={selectedStep}
            onChange={(_, value) => {
              if (Array.isArray(value)) {
                setSelectedStep(value[0]);
              } else {
                setSelectedStep(value);
              }
            }}
            min={1}
            max={5}
            step={1}
            marks
            valueLabelDisplay="auto"
            sx={{ width: "100%", maxWidth: "100%" }}
          />
        </CardContent>
      </Card>

      {/* Prediction Probabilities */}
      <Grid container sx={{ mb: 3, width: "100%", ml: 0 }}>
        {selectedPrediction &&
          Object.entries(selectedPrediction).map(
            ([state, probability]) => {
              if (state === 'step') return null;
              return (
                <Grid item xs={12} sm={4} md={4} key={state}>
                  <Card sx={{ height: "100%",ml:1 }}>
                    <CardContent>
                      <Typography color="textSecondary" gutterBottom>
                        {state.charAt(0).toUpperCase() + state.slice(1)}
                      </Typography>
                      <Typography variant="h5">
                        {(probability * 100).toFixed(1)}%
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
              );
            }
          )}
      </Grid>

      <Grid container spacing={3}>
        <Grid item xs={12}>
          <Card sx={{ width: "100%" }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                State Transition Matrix
              </Typography>
              <Box sx={{ width: "100%", height: 450, overflow: "visible" }}>
                <ResponsiveHeatMap
                  data={heatmapData}
                  margin={{ top: 70, right: 30, bottom: 30, left: 30 }}
                  valueFormat=">-.1f"
                  axisTop={{
                    tickSize: 5,
                    tickPadding: 5,
                    tickRotation: -45,
                    legend: "To State",
                    legendPosition: "middle",
                    legendOffset: -40,
                  }}
                  axisLeft={{
                    tickSize: 5,
                    tickPadding: 5,
                    tickRotation: -45,
                    legend: "From State",
                    legendPosition: "middle",
                    legendOffset: -60,
                  }}
                  colors={{ type: "sequential", scheme: "blues" }}
                  emptyColor="#555555"
                  legends={[
                    {
                      anchor: "bottom-right",
                      translateX: 0,
                      translateY: 30,
                      length: 140,
                      thickness: 8,
                      direction: "row",
                      tickPosition: "after",
                      tickSize: 3,
                      tickSpacing: 4,
                      tickOverlap: false,
                      title: "Probability %",
                      titleAlign: "start",
                      titleOffset: 4,
                    },
                  ]}
                  theme={chartTheme}
                  forceSquare={true}
                  enableLabels={true}
                  label={(cell) => cell.data.formattedValue}
                  labelTextColor={{
                    from: 'color',
                    modifiers: [['darker', 2]]
                  }}
                  tooltip={({ cell }) => (
                    <div
                      style={{
                        background: 'white',
                        padding: '5px 9px',
                        border: '1px solid #ccc',
                        borderRadius: '2px',
                      }}
                    >
                      <strong>
                        {cell.serieId} → {cell.data.x}
                      </strong>
                      <br />
                      {cell.data.formattedValue}
                    </div>
                  )}
                />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Probability Over Time
              </Typography>
              <Box sx={{ width: "100%", height: 400 }}>
                <ResponsiveLine
                  data={lineData}
                  margin={{ top: 50, right: 110, bottom: 50, left: 60 }}
                  xScale={{
                    type: 'linear',
                    min: 1,
                    max: 'auto'
                  }}
                  yScale={{
                    type: 'linear',
                    min: 0,
                    max: 1
                  }}
                  yFormat=" >-.2%"
                  axisTop={null}
                  axisRight={null}
                  axisBottom={{
                    tickSize: 5,
                    tickPadding: 5,
                    tickRotation: 0,
                    legend: 'Step',
                    legendOffset: 36,
                    legendPosition: 'middle'
                  }}
                  axisLeft={{
                    tickSize: 5,
                    tickPadding: 5,
                    tickRotation: 0,
                    legend: 'Probability',
                    legendOffset: -40,
                    legendPosition: 'middle',
                    format: '>-.0%'
                  }}
                  pointSize={10}
                  pointColor={{ theme: 'background' }}
                  pointBorderWidth={2}
                  pointBorderColor={{ from: 'serieColor' }}
                  pointLabelYOffset={-12}
                  useMesh={true}
                  legends={[
                    {
                      anchor: 'bottom-right',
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
                      symbolShape: 'circle'
                    }
                  ]}
                  theme={chartTheme}
                />
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}