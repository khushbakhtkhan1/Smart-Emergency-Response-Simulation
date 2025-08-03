import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Container,
  Typography,
  Button,
  Grid,
  Card,
  CardContent,
  useTheme,
  IconButton,
  Fade,
  Grow,
} from '@mui/material';
import {
  Speed as SpeedIcon,
  LocalHospital as HospitalIcon,
  LocalPolice as PoliceIcon,
  Fireplace as FireIcon,
  Analytics as AnalyticsIcon,
  TrackChanges as TrackChangesIcon,
  KeyboardArrowDown as KeyboardArrowDownIcon,
} from '@mui/icons-material';

const Home: React.FC = () => {
  const theme = useTheme();
  const navigate = useNavigate();

  const features = [
    {
      title: 'Real-Time Response',
      description: 'Monitor and manage emergency responses as they happen with live updates every 5 seconds.',
      icon: <SpeedIcon sx={{ fontSize: 40, color: theme.palette.primary.main }} />,
      delay: 0,
    },
    {
      title: 'Smart Resource Allocation',
      description: 'Optimal allocation of emergency units using advanced queuing theory algorithms.',
      icon: <AnalyticsIcon sx={{ fontSize: 40, color: theme.palette.primary.main }} />,
      delay: 200,
    },
    {
      title: 'Predictive Analysis',
      description: 'Forecast emergency patterns using Markov Chain models for better preparedness.',
      icon: <TrackChangesIcon sx={{ fontSize: 40, color: theme.palette.primary.main }} />,
      delay: 400,
    },
  ];

  const services = [
    {
      title: 'Medical Emergencies',
      description: 'Rapid ambulance dispatch and medical response coordination',
      icon: <HospitalIcon sx={{ fontSize: 40, color: '#e91e63' }} />,
      color: '#e91e63',
      imageSrc: 'https://images.unsplash.com/photo-1587745416684-47953f16f02f?auto=format&fit=crop&w=800&q=80',
      delay: 0,
    },
    {
      title: 'Police Services',
      description: 'Law enforcement and emergency police response management',
      icon: <PoliceIcon sx={{ fontSize: 40, color: '#2196f3' }} />,
      color: '#2196f3',
      imageSrc: 'https://images.pexels.com/photos/18367705/pexels-photo-18367705.jpeg',
      delay: 200,
    },
    {
      title: 'Fire Department',
      description: 'Fire emergency response and rescue operations',
      icon: <FireIcon sx={{ fontSize: 40, color: '#f44336' }} />,
      color: '#f44336',
      imageSrc: '/assets/images/firefighters.png',
      delay: 400,
    },
  ];

  const scrollToFeatures = () => {
    const featuresSection = document.getElementById('features');
    if (featuresSection) {
      featuresSection.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <Box>
      {/* Hero Section */}
      <Box
        sx={{
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          background: `linear-gradient(rgba(0, 0, 0, 0.7), rgba(0, 0, 0, 0.7)), url('https://images.pexels.com/photos/466685/pexels-photo-466685.jpeg')`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundAttachment: 'fixed',
          color: 'white',
          position: 'relative',
        }}
      >
        <Fade in timeout={1000}>
          <Container maxWidth="lg" sx={{ textAlign: 'center' }}>
            <Typography
              component="h1"
              variant="h2"
              gutterBottom
              sx={{ fontWeight: 'bold', mb: 4 }}
            >
              Smart City Emergency Response
            </Typography>
            <Typography variant="h5" paragraph sx={{ mb: 6 }}>
              Revolutionizing emergency response with real-time monitoring,
              intelligent resource allocation, and predictive analytics for a safer smart city.
            </Typography>
            <Box sx={{ display: 'flex', justifyContent: 'center', gap: 2 }}>
              <Button
                variant="contained"
                size="large"
                onClick={() => navigate('/dashboard')}
                sx={{
                  minWidth: 200,
                  fontSize: '1.1rem',
                  py: 1.5,
                  '&:hover': { transform: 'translateY(-2px)' },
                  transition: 'transform 0.2s',
                }}
              >
                Live Dashboard
              </Button>
              <Button
                variant="outlined"
                size="large"
                color="inherit"
                onClick={scrollToFeatures}
                sx={{
                  minWidth: 200,
                  fontSize: '1.1rem',
                  py: 1.5,
                  '&:hover': { transform: 'translateY(-2px)' },
                  transition: 'transform 0.2s',
                }}
              >
                Learn More
              </Button>
            </Box>
          </Container>
        </Fade>
        <IconButton
          color="inherit"
          onClick={scrollToFeatures}
          sx={{
            position: 'absolute',
            bottom: 40,
            animation: 'bounce 2s infinite',
            '@keyframes bounce': {
              '0%, 20%, 50%, 80%, 100%': { transform: 'translateY(0)' },
              '40%': { transform: 'translateY(-20px)' },
              '60%': { transform: 'translateY(-10px)' },
            },
          }}
        >
          <KeyboardArrowDownIcon sx={{ fontSize: 40 }} />
        </IconButton>
      </Box>

      {/* Features Section */}
      <Box id="features" sx={{ py: 10, bgcolor: 'background.paper' }}>
        <Container maxWidth="lg">
          <Typography variant="h3" align="center" gutterBottom sx={{ mb: 6 }}>
            Key Features
          </Typography>
          <Grid container spacing={4}>
            {features.map((feature, index) => (
              <Grow in timeout={1000 + feature.delay} key={index}>
                <Grid item xs={12} md={4}>
                  <Card
                    sx={{
                      height: '100%',
                      display: 'flex',
                      flexDirection: 'column',
                      transition: '0.3s',
                      '&:hover': {
                        transform: 'translateY(-8px)',
                        boxShadow: 6,
                      },
                    }}
                  >
                    <CardContent sx={{ flexGrow: 1, textAlign: 'center', p: 4 }}>
                      <Box sx={{ mb: 3 }}>{feature.icon}</Box>
                      <Typography gutterBottom variant="h5" component="h2">
                        {feature.title}
                      </Typography>
                      <Typography color="text.secondary">
                        {feature.description}
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
              </Grow>
            ))}
          </Grid>
        </Container>
      </Box>

      {/* Services Section */}
      <Box sx={{ py: 10 }}>
        <Container maxWidth="lg">
          <Typography variant="h3" align="center" gutterBottom sx={{ mb: 6 }}>
            Emergency Services
          </Typography>
          <Grid container spacing={4}>
            {services.map((service, index) => (
              <Grow in timeout={1000 + service.delay} key={index}>
                <Grid item xs={12} md={4}>
                  <Card
                    sx={{
                      height: '100%',
                      display: 'flex',
                      flexDirection: 'column',
                      transition: '0.3s',
                      '&:hover': {
                        transform: 'translateY(-8px)',
                        boxShadow: 6,
                      },
                      position: 'relative',
                      overflow: 'hidden',
                    }}
                  >
                    <Box
                      sx={{
                        height: 200,
                        overflow: 'hidden',
                        position: 'relative',
                        '&::after': {
                          content: '""',
                          position: 'absolute',
                          top: 0,
                          left: 0,
                          right: 0,
                          bottom: 0,
                          background: `linear-gradient(rgba(0,0,0,0.2), ${service.color}80)`,
                        },
                      }}
                    >
                      <Box
                        component="img"
                        src={service.imageSrc}
                        alt={service.title}
                        sx={{
                          width: '100%',
                          height: '100%',
                          objectFit: 'cover',
                          transition: '0.3s',
                          '&:hover': {
                            transform: 'scale(1.1)',
                          },
                        }}
                      />
                    </Box>
                    <CardContent sx={{ flexGrow: 1, textAlign: 'center', p: 4 }}>
                      <Box
                        sx={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          mb: 2,
                        }}
                      >
                        {service.icon}
                        <Typography
                          gutterBottom
                          variant="h5"
                          component="h2"
                          sx={{ ml: 1 }}
                        >
                          {service.title}
                        </Typography>
                      </Box>
                      <Typography color="text.secondary">
                        {service.description}
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
              </Grow>
            ))}
          </Grid>
        </Container>
      </Box>

      {/* Call to Action */}
      <Box
        sx={{
          py: 10,
          background: `linear-gradient(rgba(0, 0, 0, 0.8), rgba(0, 0, 0, 0.8)), url('https://images.pexels.com/photos/1181406/pexels-photo-1181406.jpeg')`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundAttachment: 'fixed',
          color: 'white',
        }}
      >
        <Container maxWidth="md">
          <Typography variant="h4" align="center" gutterBottom>
            Ready to see it in action?
          </Typography>
          <Typography variant="h6" align="center" paragraph sx={{ mb: 4 }}>
            Explore our live dashboard to see how we're making the city safer with smart emergency response management.
          </Typography>
          <Box sx={{ display: 'flex', justifyContent: 'center' }}>
            <Button
              variant="contained"
              color="primary"
              size="large"
              onClick={() => navigate('/dashboard')}
              sx={{
                minWidth: 200,
                fontSize: '1.1rem',
                py: 1.5,
                '&:hover': { transform: 'translateY(-2px)' },
                transition: 'transform 0.2s',
              }}
            >
              View Live Dashboard
            </Button>
          </Box>
        </Container>
      </Box>
    </Box>
  );
};

export default Home;
