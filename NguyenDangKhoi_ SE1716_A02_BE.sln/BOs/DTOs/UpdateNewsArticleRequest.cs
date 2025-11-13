using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BOs.DTOs
{

    public class UpdateNewsArticleRequest
    {
        [Required(ErrorMessage = "News title is required")]
        [StringLength(255, MinimumLength = 5,
            ErrorMessage = "News title must be between 5 and 255 characters")]
        public string NewsTitle { get; set; } = string.Empty;

        [StringLength(500,
            ErrorMessage = "Headline cannot exceed 500 characters")]
        public string? Headline { get; set; }

        [Required(ErrorMessage = "News content is required")]
        [MinLength(50,
            ErrorMessage = "News content must be at least 50 characters")]
        public string NewsContent { get; set; } = string.Empty;

        [StringLength(255,
            ErrorMessage = "News source cannot exceed 255 characters")]
        public string? NewsSource { get; set; }

        [Required(ErrorMessage = "Category ID is required")]
        [Range(1, int.MaxValue, ErrorMessage = "Category ID must be positive")]
        public int CategoryId { get; set; }

        public bool NewsStatus { get; set; } = true;

        public List<int>? TagIds { get; set; }
    }
}
