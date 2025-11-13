using BOs.DTOs;
using Microsoft.AspNetCore.Mvc;
using NguyenDangKhoi_SE1716_A02_BE.sln.Helpers;
using Service;

namespace ThangHN_SE1716_A02_BE.Controllers
{
    [ApiController]
    [Route("api/auth")]
    public class AuthController : ControllerBase
    {
        private readonly ISystemAccountService _accountService;
        private readonly IJwtService _jwtService;
        public AuthController(ISystemAccountService accountService, IJwtService jwtService)
        {
            _accountService = accountService;
            _jwtService = jwtService;
        }

        [HttpPost("login")]
        public IActionResult Login([FromBody] LoginRequest request)
        {
            if (!ModelState.IsValid)
                return ResponseHelper.ValidationError(ModelState);

            var account = _accountService.GetSystemAccount(request.Email, request.Password);
            if (account == null)
                return ResponseHelper.Unauthorized("Invalid email or password");

            var token = _jwtService.GenerateToken(
                account.AccountId,
                account.AccountEmail,
                account.AccountRole);
            var refreshToken = _jwtService.GenerateRefreshToken();

            return ResponseHelper.Success(new { Token = token }, "Login successful");
        }
    }
}
