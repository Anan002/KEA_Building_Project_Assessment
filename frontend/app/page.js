'use client';
import { useEffect, useState } from 'react';
import API from './services/api';
import AddProjectModal from './components/AddProjectModal';
import ProjectCard from './components/ProjectCard';
import './globals.css';

export default function Home() {
  const [projects, setProjects] = useState([]);
  const [filteredProjects, setFilteredProjects] = useState([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  
  // Search state
  const [searchTerm, setSearchTerm] = useState('');
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [projectsPerPage, setProjectsPerPage] = useState(5);
  const [totalPages, setTotalPages] = useState(1);

  // Responsive: Adjust projects per page based on screen size
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 640) {
        setProjectsPerPage(3); // Mobile: 3 projects per page
      } else if (window.innerWidth < 1024) {
        setProjectsPerPage(4); // Tablet: 4 projects per page
      } else {
        setProjectsPerPage(5); // Desktop: 5 projects per page
      }
    };

    handleResize(); // Set initial value
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const fetchProjects = async () => {
    setLoading(true);
    setError(null);
    try {
      console.log('Fetching projects...');
      const res = await API.get('/projects');
      console.log('Projects fetched:', res.data);
      setProjects(res.data);
      setFilteredProjects(res.data);
    } catch (err) {
      console.error('Error fetching projects:', err);
      setError('Failed to load projects. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Initial fetch
  useEffect(() => {
    fetchProjects();
  }, []);

  // Search functionality
  useEffect(() => {
    if (searchTerm.trim() === '') {
      setFilteredProjects(projects);
    } else {
      const filtered = projects.filter(project => 
        project.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        project.client_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (project.mobile_number && project.mobile_number.includes(searchTerm))
      );
      setFilteredProjects(filtered);
    }
    setCurrentPage(1);
  }, [searchTerm, projects]);

  // Update total pages when filtered projects change
  useEffect(() => {
    setTotalPages(Math.ceil(filteredProjects.length / projectsPerPage));
  }, [filteredProjects, projectsPerPage]);

  // Get current projects for pagination
  const indexOfLastProject = currentPage * projectsPerPage;
  const indexOfFirstProject = indexOfLastProject - projectsPerPage;
  const currentProjects = filteredProjects.slice(indexOfFirstProject, indexOfLastProject);

  const goToNextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const goToPreviousPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const goToPage = (pageNumber) => {
    setCurrentPage(pageNumber);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const clearSearch = () => {
    setSearchTerm('');
  };

  // Show loading state
  if (loading) {
    return (
      <div style={{ 
        height: '100vh',
        display: 'flex',
        justifyContent: 'center', 
        alignItems: 'center',
        background: '#f5f7fb',
        padding: '16px'
      }}>
        <div style={{ 
          textAlign: 'center',
          background: 'white',
          padding: 'clamp(24px, 5vw, 40px)',
          borderRadius: '12px',
          boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
          width: '90%',
          maxWidth: '400px'
        }}>
          <div style={{ fontSize: 'clamp(36px, 8vw, 48px)', marginBottom: '20px' }}>⏳</div>
          <p style={{ color: '#2c3e50', fontSize: 'clamp(16px, 4vw, 18px)', fontWeight: 500 }}>Loading projects...</p>
        </div>
      </div>
    );
  }

  // Show error state
  if (error) {
    return (
      <div style={{ 
        height: '100vh',
        display: 'flex',
        justifyContent: 'center', 
        alignItems: 'center',
        background: '#f5f7fb',
        padding: '16px'
      }}>
        <div style={{ 
          textAlign: 'center',
          background: 'white',
          padding: 'clamp(24px, 5vw, 40px)',
          borderRadius: '12px',
          boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
          width: '90%',
          maxWidth: '400px'
        }}>
          <div style={{ fontSize: 'clamp(36px, 8vw, 48px)', marginBottom: '20px' }}>❌</div>
          <p style={{ color: '#e74c3c', fontSize: 'clamp(14px, 3.5vw, 18px)', marginBottom: '20px' }}>{error}</p>
          <button 
            onClick={fetchProjects}
            style={{
              backgroundColor: '#3498db',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              padding: '12px 30px',
              fontSize: 'clamp(14px, 3.5vw, 16px)',
              cursor: 'pointer',
              transition: 'background-color 0.3s',
              fontWeight: 500,
              width: '100%',
              maxWidth: '200px'
            }}
            onMouseEnter={(e) => e.target.style.backgroundColor = '#2980b9'}
            onMouseLeave={(e) => e.target.style.backgroundColor = '#3498db'}
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ 
      height: '100vh',
      display: 'flex',
      flexDirection: 'column',
      background: '#f5f7fb'
    }}>
      {/* Fixed Header Section */}
      <div style={{ 
        flexShrink: 0,
        background: 'white',
        boxShadow: '0 2px 4px rgba(0,0,0,0.05)',
        borderBottom: '1px solid #e2e8f0'
      }}>
        <div style={{ 
          maxWidth: 1400,
          margin: '0 auto',
          padding: 'clamp(12px, 3vw, 20px) clamp(16px, 4vw, 30px)',
          width: '100%'
        }}>
          {/* Header with title and add button */}
          <div style={{ 
            display: 'flex', 
            flexDirection: window.innerWidth < 640 ? 'column' : 'row',
            justifyContent: 'space-between', 
            alignItems: window.innerWidth < 640 ? 'stretch' : 'center', 
            gap: '15px',
            marginBottom: 'clamp(12px, 3vw, 20px)'
          }}>
            <div>
              <h1 style={{ 
                fontSize: 'clamp(24px, 5vw, 32px)', 
                color: '#2c3e50',
                fontWeight: 600,
                margin: 0,
                letterSpacing: '-0.5px'
              }}>
                Projects Dashboard
              </h1>
              <p style={{ 
                color: '#7f8c8d', 
                fontSize: 'clamp(12px, 3vw, 14px)',
                marginTop: '5px',
                marginBottom: 0
              }}>
                Manage and track all your construction projects
              </p>
            </div>
            
            <button 
              onClick={() => setOpen(true)}
              style={{
                backgroundColor: '#3498db',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                padding: 'clamp(10px, 2.5vw, 12px) clamp(20px, 4vw, 28px)',
                fontSize: 'clamp(14px, 3.5vw, 16px)',
                fontWeight: 500,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                transition: 'all 0.3s',
                boxShadow: '0 2px 4px rgba(52, 152, 219, 0.2)',
                width: window.innerWidth < 640 ? '100%' : 'auto'
              }}
              onMouseEnter={(e) => {
                e.target.style.backgroundColor = '#2980b9';
                e.target.style.transform = window.innerWidth >= 640 ? 'translateY(-1px)' : 'none';
                e.target.style.boxShadow = window.innerWidth >= 640 ? '0 4px 8px rgba(52, 152, 219, 0.3)' : '0 2px 4px rgba(52, 152, 219, 0.2)';
              }}
              onMouseLeave={(e) => {
                e.target.style.backgroundColor = '#3498db';
                e.target.style.transform = 'translateY(0)';
                e.target.style.boxShadow = '0 2px 4px rgba(52, 152, 219, 0.2)';
              }}
            >
              <span style={{ fontSize: 'clamp(18px, 4vw, 20px)' }}>+</span>
              <span style={{ display: window.innerWidth < 380 ? 'none' : 'inline' }}>Add New Project</span>
              <span style={{ display: window.innerWidth < 380 ? 'inline' : 'none' }}>Add</span>
            </button>
          </div>

          {/* Search Bar and Results Count */}
          {(projects.length > 0 || searchTerm) && (
            <div style={{ 
              display: 'flex',
              flexDirection: window.innerWidth < 640 ? 'column' : 'row',
              gap: 'clamp(10px, 2vw, 20px)',
              alignItems: window.innerWidth < 640 ? 'stretch' : 'center'
            }}>
              <div style={{ 
                flex: '1',
                position: 'relative',
                width: '100%'
              }}>
                <input
                  type="text"
                  placeholder={window.innerWidth < 480 ? "🔍 Search..." : "🔍 Search by project name, client name, or mobile number..."}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  style={{
                    width: '40%',
                    padding: 'clamp(10px, 2.5vw, 14px) clamp(40px, 8vw, 45px) clamp(10px, 2.5vw, 14px) clamp(15px, 3vw, 20px)',
                    border: '2px solid #e2e8f0',
                    borderRadius: '10px',
                    fontSize: 'clamp(14px, 3.5vw, 15px)',
                    outline: 'none',
                    transition: 'all 0.3s',
                    backgroundColor: '#f8fafc'
                  }}
                  onFocus={(e) => {
                    e.target.style.borderColor = '#3498db';
                    e.target.style.backgroundColor = 'white';
                    e.target.style.boxShadow = '0 0 0 3px rgba(52, 152, 219, 0.1)';
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = '#e2e8f0';
                    e.target.style.backgroundColor = '#f8fafc';
                    e.target.style.boxShadow = 'none';
                  }}
                />
                {searchTerm && (
                  <button
                    onClick={clearSearch}
                    style={{
                      position: 'absolute',
                      right: '12px',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      background: 'none',
                      border: 'none',
                      fontSize: 'clamp(16px, 4vw, 18px)',
                      cursor: 'pointer',
                      color: '#95a5a6',
                      padding: '8px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      borderRadius: '50%',
                      transition: 'all 0.2s'
                    }}
                    onMouseEnter={(e) => {
                      e.target.style.backgroundColor = '#f1f5f9';
                      e.target.style.color = '#64748b';
                    }}
                    onMouseLeave={(e) => {
                      e.target.style.backgroundColor = 'transparent';
                      e.target.style.color = '#95a5a6';
                    }}
                  >
                    ✕
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      <AddProjectModal open={open} onClose={() => setOpen(false)} refresh={fetchProjects} />

      {/* Scrollable Body Section */}
      <div style={{ 
        flex: 1,
        overflowY: 'auto',
        padding: 'clamp(16px, 4vw, 30px)'
      }}>
        <div style={{ 
          maxWidth: 1400,
          margin: '0 auto',
          width: '100%'
        }}>
          {/* Projects List or Empty State */}
          {filteredProjects.length > 0 ? (
            <>
              {currentProjects.map(p => (
                <ProjectCard key={p.id} project={p} refresh={fetchProjects} />
              ))}
            </>
          ) : (
            // Empty State Message
            <div style={{
              textAlign: 'center',
              padding: 'clamp(40px, 10vw, 80px) clamp(20px, 5vw, 40px)',
              background: 'white',
              borderRadius: '16px',
              boxShadow: '0 4px 6px rgba(0,0,0,0.05)',
              border: '1px solid #e2e8f0'
            }}>
              {searchTerm ? (
                // No search results
                <>
                  <div style={{ fontSize: 'clamp(48px, 12vw, 64px)', marginBottom: '24px' }}>🔍</div>
                  <h2 style={{ 
                    color: '#2c3e50', 
                    marginBottom: '12px',
                    fontSize: 'clamp(20px, 5vw, 24px)',
                    fontWeight: 600
                  }}>
                    No projects found
                  </h2>
                  <p style={{ 
                    color: '#7f8c8d', 
                    marginBottom: '24px',
                    fontSize: 'clamp(14px, 3.5vw, 16px)'
                  }}>
                    No projects match your search "{searchTerm}"
                  </p>
                  <button
                    onClick={clearSearch}
                    style={{
                      backgroundColor: '#95a5a6',
                      color: 'white',
                      border: 'none',
                      borderRadius: '8px',
                      padding: 'clamp(10px, 2.5vw, 12px) clamp(20px, 5vw, 30px)',
                      fontSize: 'clamp(14px, 3.5vw, 16px)',
                      cursor: 'pointer',
                      transition: 'background-color 0.3s',
                      fontWeight: 500,
                      width: window.innerWidth < 380 ? '100%' : 'auto'
                    }}
                    onMouseEnter={(e) => e.target.style.backgroundColor = '#7f8c8d'}
                    onMouseLeave={(e) => e.target.style.backgroundColor = '#95a5a6'}
                  >
                    Clear Search
                  </button>
                </>
              ) : (
                // No projects at all
                <>
                  <div style={{ fontSize: 'clamp(48px, 12vw, 64px)', marginBottom: '24px' }}>📋</div>
                  <h2 style={{ 
                    color: '#2c3e50', 
                    marginBottom: '12px',
                    fontSize: 'clamp(20px, 5vw, 24px)',
                    fontWeight: 600
                  }}>
                    No projects yet
                  </h2>
                  <p style={{ 
                    color: '#7f8c8d', 
                    marginBottom: '24px',
                    fontSize: 'clamp(14px, 3.5vw, 16px)'
                  }}>
                    Get started by creating your first project
                  </p>
                  <button
                    onClick={() => setOpen(true)}
                    style={{
                      backgroundColor: '#3498db',
                      color: 'white',
                      border: 'none',
                      borderRadius: '8px',
                      padding: 'clamp(10px, 2.5vw, 12px) clamp(20px, 5vw, 30px)',
                      fontSize: 'clamp(14px, 3.5vw, 16px)',
                      cursor: 'pointer',
                      transition: 'all 0.3s',
                      fontWeight: 500,
                      width: window.innerWidth < 380 ? '100%' : 'auto'
                    }}
                    onMouseEnter={(e) => {
                      e.target.style.backgroundColor = '#2980b9';
                      e.target.style.transform = window.innerWidth >= 640 ? 'translateY(-1px)' : 'none';
                      e.target.style.boxShadow = window.innerWidth >= 640 ? '0 4px 8px rgba(52, 152, 219, 0.3)' : 'none';
                    }}
                    onMouseLeave={(e) => {
                      e.target.style.backgroundColor = '#3498db';
                      e.target.style.transform = 'translateY(0)';
                      e.target.style.boxShadow = 'none';
                    }}
                  >
                    + Add Your First Project
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Fixed Footer with Pagination */}
      {filteredProjects.length > 0 && totalPages > 1 && (
        <div style={{ 
          flexShrink: 0,
          background: 'white',
          borderTop: '1px solid #e2e8f0',
          boxShadow: '0 -2px 4px rgba(0,0,0,0.02)'
        }}>
          <div style={{ 
            maxWidth: 1400,
            margin: '0 auto',
            padding: 'clamp(12px, 3vw, 16px) clamp(16px, 4vw, 30px)',
            width: '100%'
          }}>
            <div style={{
              display: 'flex',
              flexDirection: window.innerWidth < 480 ? 'column' : 'row',
              justifyContent: 'center',
              alignItems: 'center',
              gap: 'clamp(8px, 2vw, 12px)'
            }}>
              <div style={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                gap: '8px',
                order: window.innerWidth < 480 ? 2 : 1
              }}>
                <button
                  onClick={goToPreviousPage}
                  disabled={currentPage === 1}
                  style={{
                    padding: 'clamp(8px, 2vw, 10px) clamp(12px, 3vw, 20px)',
                    backgroundColor: currentPage === 1 ? '#f1f5f9' : '#3498db',
                    color: currentPage === 1 ? '#94a3b8' : 'white',
                    border: 'none',
                    borderRadius: '8px',
                    cursor: currentPage === 1 ? 'not-allowed' : 'pointer',
                    fontSize: 'clamp(13px, 3.2vw, 14px)',
                    fontWeight: 500,
                    transition: 'all 0.3s',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '5px'
                  }}
                  onMouseEnter={(e) => {
                    if (currentPage !== 1) {
                      e.target.style.backgroundColor = '#2980b9';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (currentPage !== 1) {
                      e.target.style.backgroundColor = '#3498db';
                    }
                  }}
                >
                  <span style={{ display: window.innerWidth < 360 ? 'none' : 'inline' }}>←</span>
                  <span>Prev</span>
                </button>

                {/* Page Numbers - Simplified for mobile */}
                <div style={{ display: 'flex', gap: '4px' }}>
                  {window.innerWidth < 480 ? (
                    // Mobile: Show current page and total
                    <span style={{
                      padding: '8px 12px',
                      backgroundColor: '#3498db',
                      color: 'white',
                      borderRadius: '8px',
                      fontSize: '14px',
                      fontWeight: 600
                    }}>
                      {currentPage} / {totalPages}
                    </span>
                  ) : (
                    // Desktop: Show page numbers
                    [...Array(totalPages)].map((_, index) => {
                      const pageNumber = index + 1;
                      if (
                        pageNumber === 1 ||
                        pageNumber === totalPages ||
                        (pageNumber >= currentPage - 1 && pageNumber <= currentPage + 1)
                      ) {
                        return (
                          <button
                            key={pageNumber}
                            onClick={() => goToPage(pageNumber)}
                            style={{
                              width: '36px',
                              height: '36px',
                              backgroundColor: currentPage === pageNumber ? '#3498db' : 'white',
                              color: currentPage === pageNumber ? 'white' : '#2c3e50',
                              border: currentPage === pageNumber ? 'none' : '1px solid #e2e8f0',
                              borderRadius: '8px',
                              cursor: 'pointer',
                              fontSize: '14px',
                              fontWeight: currentPage === pageNumber ? '600' : '500',
                              transition: 'all 0.3s'
                            }}
                            onMouseEnter={(e) => {
                              if (currentPage !== pageNumber) {
                                e.target.style.backgroundColor = '#f8fafc';
                                e.target.style.borderColor = '#3498db';
                              }
                            }}
                            onMouseLeave={(e) => {
                              if (currentPage !== pageNumber) {
                                e.target.style.backgroundColor = 'white';
                                e.target.style.borderColor = '#e2e8f0';
                              }
                            }}
                          >
                            {pageNumber}
                          </button>
                        );
                      } else if (
                        pageNumber === currentPage - 2 ||
                        pageNumber === currentPage + 2
                      ) {
                        return (
                          <span 
                            key={pageNumber} 
                            style={{ 
                              color: '#94a3b8',
                              width: '36px',
                              height: '36px',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontSize: '16px'
                            }}
                          >
                            ...
                          </span>
                        );
                      }
                      return null;
                    })
                  )}
                </div>

                <button
                  onClick={goToNextPage}
                  disabled={currentPage === totalPages}
                  style={{
                    padding: 'clamp(8px, 2vw, 10px) clamp(12px, 3vw, 20px)',
                    backgroundColor: currentPage === totalPages ? '#f1f5f9' : '#3498db',
                    color: currentPage === totalPages ? '#94a3b8' : 'white',
                    border: 'none',
                    borderRadius: '8px',
                    cursor: currentPage === totalPages ? 'not-allowed' : 'pointer',
                    fontSize: 'clamp(13px, 3.2vw, 14px)',
                    fontWeight: 500,
                    transition: 'all 0.3s',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '5px'
                  }}
                  onMouseEnter={(e) => {
                    if (currentPage !== totalPages) {
                      e.target.style.backgroundColor = '#2980b9';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (currentPage !== totalPages) {
                      e.target.style.backgroundColor = '#3498db';
                    }
                  }}
                >
                  <span>Next</span>
                  <span style={{ display: window.innerWidth < 360 ? 'none' : 'inline' }}>→</span>
                </button>
              </div>
              
              {/* Page info for mobile */}
              {window.innerWidth < 480 && (
                <div style={{
                  fontSize: '13px',
                  color: '#7f8c8d',
                  order: 1
                }}>
                  Page {currentPage} of {totalPages}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}