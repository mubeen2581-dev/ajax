$(document).ready(function() {
    // Initialize DataTable
    let usersTable = $('#usersTable').DataTable({
        ajax: {
            url: 'get_users.php',
            dataSrc: ''
        },
        columns: [
            { data: 'id' },
            { data: 'name' },
            { data: 'email' },
            { data: 'phone' },
            { data: 'age' },
            { data: 'city' },
            { data: 'created_at' }
        ],
        order: [[0, 'desc']],
        responsive: true
    });

    // Registration Form Submission
    $('#registrationForm').on('submit', function(e) {
        e.preventDefault();
        
        const submitBtn = $('#submitBtn');
        const originalText = submitBtn.text();
        
        // Disable button and show loading
        submitBtn.prop('disabled', true).html(originalText + ' <span class="loading"></span>');
        
        $.ajax({
            url: 'server.php',
            type: 'POST',
            data: $(this).serialize() + '&action=register',
            dataType: 'json',
            success: function(response) {
                if (response.success) {
                    showMessage('#registrationMessage', response.message, 'success');
                    $('#registrationForm')[0].reset();
                    usersTable.ajax.reload(); // Refresh the table
                } else {
                    showMessage('#registrationMessage', response.message, 'error');
                }
            },
            error: function() {
                showMessage('#registrationMessage', 'An error occurred. Please try again.', 'error');
            },
            complete: function() {
                submitBtn.prop('disabled', false).text(originalText);
            }
        });
    });

    // File Upload Form Submission
    $('#fileUploadForm').on('submit', function(e) {
        e.preventDefault();
        
        const uploadBtn = $('#uploadBtn');
        const originalText = uploadBtn.text();
        const progressBar = $('#uploadProgress');
        const progressFill = $('.progress-fill');
        
        // Validate file
        const fileInput = $('#fileInput')[0];
        if (!fileInput.files[0]) {
            showMessage('#uploadMessage', 'Please select a file.', 'error');
            return;
        }
        
        const file = fileInput.files[0];
        const maxSize = 10 * 1024 * 1024; // 10MB
        
        if (file.size > maxSize) {
            showMessage('#uploadMessage', 'File size must be less than 10MB.', 'error');
            return;
        }
        
        // Prepare form data
        const formData = new FormData(this);
        formData.append('action', 'upload');
        
        // Show progress bar and disable button
        progressBar.show();
        uploadBtn.prop('disabled', true).text('Uploading...');
        
        $.ajax({
            url: 'server.php',
            type: 'POST',
            data: formData,
            processData: false,
            contentType: false,
            dataType: 'json',
            xhr: function() {
                const xhr = new window.XMLHttpRequest();
                xhr.upload.addEventListener('progress', function(e) {
                    if (e.lengthComputable) {
                        const percentComplete = (e.loaded / e.total) * 100;
                        progressFill.css('width', percentComplete + '%');
                    }
                }, false);
                return xhr;
            },
            success: function(response) {
                if (response.success) {
                    showMessage('#uploadMessage', response.message, 'success');
                    $('#fileUploadForm')[0].reset();
                    $('#filePreview').empty();
                    
                    // Show uploaded image immediately
                    if (response.file_path) {
                        displayUploadedImage(response.file_path, response.description);
                    }
                    
                    // Refresh files gallery
                    loadFilesGallery();
                } else {
                    showMessage('#uploadMessage', response.message, 'error');
                }
            },
            error: function() {
                showMessage('#uploadMessage', 'Upload failed. Please try again.', 'error');
            },
            complete: function() {
                uploadBtn.prop('disabled', false).text(originalText);
                progressBar.hide();
                progressFill.css('width', '0%');
            }
        });
    });

    // File Input Change Event for Preview
    $('#fileInput').on('change', function() {
        const file = this.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = function(e) {
                $('#filePreview').html(`
                    <h4>Preview:</h4>
                    <img src="${e.target.result}" alt="Preview">
                `);
            };
            reader.readAsDataURL(file);
        } else {
            $('#filePreview').empty();
        }
    });

    // Refresh Data Button
    $('#refreshData').on('click', function() {
        usersTable.ajax.reload();
        showMessage('#registrationMessage', 'Data refreshed successfully!', 'success');
    });

    // Refresh Files Button
    $('#refreshFiles').on('click', function() {
        loadFilesGallery();
    });

    // Load files gallery on page load
    loadFilesGallery();

    // Helper Functions
    function showMessage(selector, message, type) {
        const messageEl = $(selector);
        messageEl.removeClass('success error').addClass(type).text(message).show();
        setTimeout(() => {
            messageEl.hide();
        }, 5000);
    }

    function displayUploadedImage(filePath, description) {
        $('#filePreview').html(`
            <h4>Uploaded Successfully:</h4>
            <img src="${filePath}" alt="Uploaded Image">
            <p><strong>Description:</strong> ${description || 'No description'}</p>
        `);
    }

    function loadFilesGallery() {
        $.ajax({
            url: 'get_files.php',
            type: 'GET',
            dataType: 'json',
            success: function(response) {
                if (response.success) {
                    displayFilesGallery(response.files);
                } else {
                    $('#filesGallery').html('<p>No files found.</p>');
                }
            },
            error: function() {
                $('#filesGallery').html('<p>Error loading files.</p>');
            }
        });
    }

    function displayFilesGallery(files) {
        let html = '';
        if (files.length === 0) {
            html = '<p>No files uploaded yet.</p>';
        } else {
            files.forEach(file => {
                html += `
                    <div class="file-item">
                        <img src="${file.file_path}" alt="${file.description}">
                        <div class="file-info">
                            <h4>${file.original_name}</h4>
                            <p><strong>Description:</strong> ${file.description || 'No description'}</p>
                            <p><strong>Uploaded:</strong> ${file.upload_date}</p>
                            <p><strong>Size:</strong> ${formatFileSize(file.file_size)}</p>
                        </div>
                    </div>
                `;
            });
        }
        $('#filesGallery').html(html);
    }

    function formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }
});
