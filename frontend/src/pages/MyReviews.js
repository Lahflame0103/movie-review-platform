import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Spinner, Alert, Badge, Modal, Form } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import axios from 'axios';

const MyReviews = ({ user }) => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingReview, setEditingReview] = useState(null);
  const [editRating, setEditRating] = useState(5);
  const [editReviewText, setEditReviewText] = useState('');
  const [editLoading, setEditLoading] = useState(false);

  useEffect(() => {
    if (user) {
      fetchUserReviews();
    }
  }, [user]);

  const fetchUserReviews = async () => {
    try {
      const response = await axios.get(`http://localhost:5000/api/reviews/user/${user.id}`);
      
      if (response.data && response.data.success) {
        setReviews(response.data.reviews || []);
        setError('');
      } else {
        setError('No reviews found for your account.');
      }
    } catch (error) {
      console.error('Error:', error);
      setError('Failed to fetch your reviews.');
    } finally {
      setLoading(false);
    }
  };

  const handleEditReview = (review) => {
    setEditingReview(review);
    setEditRating(review.rating);
    setEditReviewText(review.review);
    setShowEditModal(true);
  };

  const handleUpdateReview = async (e) => {
    e.preventDefault();
    if (!editingReview) return;

    setEditLoading(true);
    try {
      await axios.put(`http://localhost:5000/api/reviews/${editingReview.id}`, {
        rating: editRating,
        review: editReviewText
      });

      // Update the review in the local state
      setReviews(reviews.map(review => 
        review.id === editingReview.id 
          ? { 
              ...review, 
              rating: editRating, 
              review: editReviewText,
              updatedAt: new Date().toISOString()
            }
          : review
      ));

      setShowEditModal(false);
      setEditingReview(null);
      setEditRating(5);
      setEditReviewText('');
    } catch (error) {
      setError('Failed to update review');
      console.error('Error updating review:', error);
    } finally {
      setEditLoading(false);
    }
  };

  const handleDeleteReview = async (reviewId) => {
    if (window.confirm('Are you sure you want to delete this review?')) {
      try {
        await axios.delete(`http://localhost:5000/api/reviews/${reviewId}`);
        setReviews(reviews.filter(review => review.id !== reviewId));
      } catch (error) {
        setError('Failed to delete review');
      }
    }
  };

  const closeEditModal = () => {
    setShowEditModal(false);
    setEditingReview(null);
    setEditRating(5);
    setEditReviewText('');
  };

  if (loading) {
    return (
      <Container className="text-center py-5">
        <Spinner animation="border" variant="primary" />
        <p className="mt-2">Loading your reviews...</p>
      </Container>
    );
  }

  return (
    <Container className="py-4">
      <Row className="mb-4">
        <Col>
          <h1>My Reviews</h1>
          <p className="text-muted">Manage your movie reviews</p>
        </Col>
      </Row>

      {error && (
        <Alert variant="danger" dismissible onClose={() => setError('')}>
          {error}
        </Alert>
      )}

      {reviews.length === 0 && !error ? (
        <Row>
          <Col className="text-center py-5">
            <h4>No reviews yet</h4>
            <p className="text-muted">Start reviewing movies to see them here!</p>
            <Button as={Link} to="/search" variant="primary">
              Browse Movies
            </Button>
          </Col>
        </Row>
      ) : (
        <>
          <Row className="mb-3">
            <Col>
              <h5>Total Reviews: <Badge bg="primary">{reviews.length}</Badge></h5>
            </Col>
          </Row>
          <Row>
            {reviews.map(review => (
              <Col key={review.id} xs={12} className="mb-3">
                <Card className="shadow-sm">
                  <Card.Body>
                    <Row>
                      <Col md={8}>
                        <h5 className="mb-3">
                          <Link to={`/movie/${review.movieId}`} className="text-decoration-none">
                            {review.movieTitle}
                          </Link>
                        </h5>
                        <div className="mb-2">
                          {'⭐'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)}
                          <span className="ms-2 text-muted">({review.rating}/5)</span>
                        </div>
                        <p className="mb-3">{review.review}</p>
                        <small className="text-muted">
                          Reviewed on {new Date(review.createdAt).toLocaleDateString()}
                          {review.updatedAt !== review.createdAt && (
                            <span className="ms-2">
                              (edited on {new Date(review.updatedAt).toLocaleDateString()})
                            </span>
                          )}
                        </small>
                      </Col>
                      <Col md={4} className="text-end">
                        <div className="d-flex flex-column gap-2">
                          <Button 
                            as={Link} 
                            to={`/movie/${review.movieId}`}
                            variant="outline-primary"
                          >
                            View Movie
                          </Button>
                          <Button 
                            variant="outline-warning"
                            onClick={() => handleEditReview(review)}
                          >
                            Edit Review
                          </Button>
                          <Button 
                            variant="outline-danger"
                            onClick={() => handleDeleteReview(review.id)}
                          >
                            Delete Review
                          </Button>
                        </div>
                      </Col>
                    </Row>
                  </Card.Body>
                </Card>
              </Col>
            ))}
          </Row>
        </>
      )}

      {/* Edit Review Modal */}
      <Modal show={showEditModal} onHide={closeEditModal} centered>
        <Modal.Header closeButton>
          <Modal.Title>Edit Review</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleUpdateReview}>
          <Modal.Body>
            {editingReview && (
              <div className="mb-3">
                <h6>Movie: {editingReview.movieTitle}</h6>
              </div>
            )}
            <Form.Group className="mb-3">
              <Form.Label>
                <strong>Your Rating</strong>
              </Form.Label>
              <div>
                {[1, 2, 3, 4, 5].map(star => (
                  <Button
                    key={star}
                    type="button"
                    variant={star <= editRating ? 'warning' : 'outline-warning'}
                    onClick={() => setEditRating(star)}
                    className="me-1 mb-2"
                  >
                    {star} ⭐
                  </Button>
                ))}
              </div>
              <Form.Text className="text-muted">
                Selected: {editRating} out of 5 stars
              </Form.Text>
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>
                <strong>Your Review</strong>
              </Form.Label>
              <Form.Control
                as="textarea"
                rows={4}
                value={editReviewText}
                onChange={(e) => setEditReviewText(e.target.value)}
                placeholder="Share your thoughts about this movie..."
                required
              />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button 
              variant="secondary" 
              onClick={closeEditModal}
              disabled={editLoading}
            >
              Cancel
            </Button>
            <Button 
              type="submit" 
              variant="primary" 
              disabled={editLoading || !editReviewText.trim()}
            >
              {editLoading ? (
                <>
                  <Spinner animation="border" size="sm" className="me-2" />
                  Updating...
                </>
              ) : (
                'Update Review'
              )}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </Container>
  );
};

export default MyReviews;