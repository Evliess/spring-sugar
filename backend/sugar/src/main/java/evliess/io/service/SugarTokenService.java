package evliess.io.service;

import evliess.io.entity.SugarToken;
import evliess.io.jpa.AuditTokenRepository;
import evliess.io.jpa.SugarTokenRepository;
import evliess.io.utils.TokenUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class SugarTokenService {

    private final SugarTokenRepository sugarTokenRepository;
    private final AuditTokenRepository auditTokenRepository;

    @Autowired
    public SugarTokenService(SugarTokenRepository sugarTokenRepository,
                             AuditTokenRepository auditTokenRepository) {
        this.sugarTokenRepository = sugarTokenRepository;
        this.auditTokenRepository = auditTokenRepository;
    }

    public void save(SugarToken token) {
        sugarTokenRepository.save(token);
    }

    public boolean isTokenValid(String token) {
        if (token == null || token.isEmpty()) {
            return false;
        }
        if (!TokenUtils.isValidToken(token)) {
            return false;
        }
        // 必须真实存在于 S_TOKEN；deactive 会把 token 改名成 token+"inactive"，
        // 所以已停用的码在这里查不到，自然失效
        if (sugarTokenRepository.findByToken(token) != null) {
            return true;
        }
        if (sugarTokenRepository.findByToken(token + "inactive") != null) {
            return false;
        }
        // 支付发放的口令此前只记录在 S_AUDIT，未写入 S_TOKEN，继续认可这类已发放的码
        return auditTokenRepository.countByToken(token) > 0;
    }
}
