import React from 'react';
import { Box, Button, Container, Typography } from '@mui/material';
import Grid from '@mui/material/Grid';
// import temp from '../../Image/notfound_page.jpg';

export default function Error() {
  // Access the base URL from the environment variable
  const baseUrl = process.env.AribaLogin;

  return (
    <Box
      sx={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '90vh'
      }}
    >
      <Container maxWidth="md">
        <Grid container spacing={1}>
          <Grid item xs={6}>
            <Typography variant="h1">
              404
            </Typography>
            <Typography variant="h6">
              The page you’re looking for doesn’t exist.
            </Typography>
            <Button href={`${baseUrl}`} variant="contained">Log in</Button>
          </Grid>
          <Grid item xs={6}>
            {/* <img
              src={temp}
              alt="Not Found"
              width={500} height={250}
            /> */}
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
}