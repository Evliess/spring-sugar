package evliess.io.service;

import evliess.io.entity.SugarToken;
import evliess.io.jpa.SugarTokenRepository;
import evliess.io.utils.TokenUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class SugarTokenService {

    private final SugarTokenRepository sugarTokenRepository;

    @Autowired
    public SugarTokenService(SugarTokenRepository sugarTokenRepository) {
        this.sugarTokenRepository = sugarTokenRepository;
    }

    public void save(SugarToken token) {
        sugarTokenRepository.save(token);
    }

    public boolean isTokenValid(String token) {
        if (token == null || token.isEmpty()) {
            return false;
        }
        // 必须真实存在于 S_TOKEN；deactive 会把 token 改名成 token+"inactive"，
        // 所以已停用的码在这里查不到，自然失效
        return TokenUtils.isValidToken(token) && sugarTokenRepository.findByToken(token) != null;
    }
}
