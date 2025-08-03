import { Box, Grid, Card, CardContent, Typography, CircularProgress } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { ResponsivePie } from '@nivo/pie';

interface State {
  active_incidents: Array<{
    id: string;
    type: string;
    severity: string;
    location: string;
    wait_time: number;
  }>;
  available_units: {
    medical: number;
    police: number;
    fire: number;
  };
  metrics: {
    average_response_time: number;
    average_wait_time: number;
    total_incidents: number;
  };
}

const fetchState = async (): Promise<State> => {
  const response = await fetch('http://127.0.0.1:8000/api/state');
  if (!response.ok) {
    throw new Error('Failed to fetch state');
  }
  return response.json();
};

export default function Dashboard() {
  const { data: state, isLoading, error } = useQuery({
    queryKey: ['state'],
    queryFn: fetchState,
    refetchInterval: 5000
  });

  if (isLoading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" height="100vh">
        <CircularProgress />
      </Box>
    );
  }

  if (error || !state) {
    return (
      <Box p={3}>
        <Typography color="error">
          Error loading dashboard data. Please try again later.
        </Typography>
      </Box>
    );
  }

  // Calculate incident type distribution for pie chart
  const incidentTypes = state.active_incidents.reduce((acc: { [key: string]: number }, incident) => {
    acc[incident.type] = (acc[incident.type] || 0) + 1;
    return acc;
  }, {});

  const pieData = Object.entries(incidentTypes).map(([type, count]) => ({
    id: type,
    label: type.charAt(0).toUpperCase() + type.slice(1),
    value: count
  }));

  // Calculate unit utilization for pie chart
  const unitData = Object.entries(state.available_units).map(([type, count]) => ({
    id: type,
    label: type.charAt(0).toUpperCase() + type.slice(1),
    value: count
  }));

  return (
    <Box p={3}>
      <Typography variant="h4" gutterBottom sx={{mt:-9,mb:3,textAlign:"center"}}>
        Emergency Response Dashboard
      </Typography>

      <Grid container spacing={3}>
        {/* Metrics Cards */}
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Average Response Time
              </Typography>
              <Typography variant="h5">
                {state.metrics.average_response_time.toFixed(1)} min
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Average Wait Time
              </Typography>
              <Typography variant="h5">
                {state.metrics.average_wait_time.toFixed(1)} min
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Total Incidents
              </Typography>
              <Typography variant="h5">
                {state.metrics.total_incidents}
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        {/* Active Incidents */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Active Incidents
              </Typography>
              <Grid container spacing={2}>
                {state.active_incidents.map((incident) => (
                  <Grid item xs={12} sm={6} md={4} key={incident.id}>
                    <Card variant="outlined">
                      <CardContent>
                        <Typography variant="subtitle1">
                          {incident.type.charAt(0).toUpperCase() + incident.type.slice(1)} - {incident.severity}
                        </Typography>
                        <Typography color="textSecondary">
                          Location: {incident.location}
                        </Typography>
                        <Typography color="textSecondary">
                          Wait Time: {incident.wait_time.toFixed(1)} min
                        </Typography>
                      </CardContent>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            </CardContent>
          </Card>
        </Grid>

        {/* Charts */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Incident Type Distribution
              </Typography>
              <Box height={300}>
                <ResponsivePie
                  data={pieData}
                  margin={{ top: 40, right: 80, bottom: 80, left: 80 }}
                  innerRadius={0.5}
                  padAngle={0.7}
                  cornerRadius={3}
                  activeOuterRadiusOffset={8}
                  colors={{ scheme: 'paired' }}
                  arcLinkLabelsSkipAngle={10}
                  arcLinkLabelsTextColor="#333333"
                  arcLinkLabelsThickness={2}
                  arcLabelsSkipAngle={10}
                  legends={[
                    {
                      anchor: 'bottom',
                      direction: 'row',
                      justify: false,
                      translateY: 56,
                      itemsSpacing: 0,
                      itemWidth: 100,
                      itemHeight: 18,
                      itemTextColor: '#999',
                      itemDirection: 'left-to-right',
                      itemOpacity: 1,
                      symbolSize: 18,
                      symbolShape: 'circle'
                    }
                  ]}
                />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Available Units
              </Typography>
              <Box height={300}>
                <ResponsivePie
                  data={unitData}
                  margin={{ top: 40, right: 80, bottom: 80, left: 80 }}
                  innerRadius={0.5}
                  padAngle={0.7}
                  cornerRadius={3}
                  activeOuterRadiusOffset={8}
                  colors={{ scheme: 'category10' }}
                  arcLinkLabelsSkipAngle={10}
                  arcLinkLabelsTextColor="#333333"
                  arcLinkLabelsThickness={2}
                  arcLabelsSkipAngle={10}
                  legends={[
                    {
                      anchor: 'bottom',
                      direction: 'row',
                      justify: false,
                      translateY: 56,
                      itemsSpacing: 0,
                      itemWidth: 100,
                      itemHeight: 18,
                      itemTextColor: '#999',
                      itemDirection: 'left-to-right',
                      itemOpacity: 1,
                      symbolSize: 18,
                      symbolShape: 'circle'
                    }
                  ]}
                />
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}
