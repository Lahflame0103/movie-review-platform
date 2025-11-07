import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Spinner } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import axios from 'axios';

const Home = () => {
  const [popularMovies, setPopularMovies] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPopularMovies();
  }, []);

  const fetchPopularMovies = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/movies/popular');
      setPopularMovies(response.data.results || []);
    } catch (error) {
      console.error('Error fetching movies:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Container className="text-center py-5">
        <Spinner animation="border" variant="primary" />
        <p className="mt-2">Loading popular movies...</p>
      </Container>
    );
  }

  return (
    <div>
      <div className="hero-section text-white py-5 mb-4">
        <Container>
          <Row>
            <Col lg={8}>
              <h1 className="display-4 fw-bold mb-4">Welcome to MovieReviews</h1>
              <p className="lead mb-4">
                Discover, rate, and review your favorite movies.
              </p>
              <Button as={Link} to="/search" variant="light" size="lg">
                Explore Movies
              </Button>
            </Col>
          </Row>
        </Container>
      </div>

      <Container>
        <Row className="mb-4">
          <Col>
            <h2>Popular Movies</h2>
          </Col>
        </Row>
        <Row>
          {popularMovies.slice(0, 8).map(movie => (
            <Col key={movie.id} xs={12} sm={6} md={4} lg={3} className="mb-4">
              <Card className="h-100 shadow-sm">
                <Card.Img 
                  variant="top" 
                  src={movie.poster_path ? `https://image.tmdb.org/t/p/w500${movie.poster_path}` : '/placeholder.jpg'}
                  alt={movie.title}
                  style={{ height: '300px', objectFit: 'cover' }}
                />
                <Card.Body className="d-flex flex-column">
                  <Card.Title className="fs-6">{movie.title}</Card.Title>
                  <Card.Text className="text-muted small">
                    {new Date(movie.release_date).getFullYear()}
                  </Card.Text>
                  <div className="mt-auto">
                    <Button as={Link} to={`/movie/${movie.id}`} variant="primary" size="sm" className="w-100">
                      View Details
                    </Button>
                  </div>
                </Card.Body>
              </Card>
            </Col>
          ))}
        </Row>
      </Container>
    </div>
  );
};

export default Home;