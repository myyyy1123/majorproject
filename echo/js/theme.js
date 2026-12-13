const savedTheme = localStorage.getItem('echo-theme');
const themeToggleBtns = document.querySelectorAll('.themeToggle');

if (savedTheme === 'dark') {
  document.body.classList.add('dark-theme');
  themeToggleBtns.forEach(btn => btn.textContent = '☀️');
}

themeToggleBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    document.body.classList.toggle('dark-theme');
    const isDark = document.body.classList.contains('dark-theme');
    
    themeToggleBtns.forEach(b => b.textContent = isDark ? '☀️' : '🌙');
    localStorage.setItem('echo-theme', isDark ? 'dark' : 'light');
  });
});

// --- SCROLL REVEAL ANIMATION ---
document.addEventListener("DOMContentLoaded", () => {
  // Find all the steps
  const steps = document.querySelectorAll('.step');
  
  // Add the 'reveal' class to them initially
  steps.forEach(step => step.classList.add('reveal'));

  // Set up the Intersection Observer
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        // Add a slight delay based on the element's index for a cascading effect
        setTimeout(() => {
          entry.target.classList.add('active');
        }, 100 * Array.from(steps).indexOf(entry.target));
        
        // Stop observing once it's visible
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.2 }); // Trigger when 20% of the element is visible

  // Start observing each step
  steps.forEach(step => observer.observe(step));
});