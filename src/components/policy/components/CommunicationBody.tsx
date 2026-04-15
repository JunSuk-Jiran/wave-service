import { useTranslation } from 'react-i18next'
import PermissionBadge from './PermissionBadge'
import SettingRow from './SettingRow'
import type { ChatConfig, ChannelChatConfig, MessageConfig } from '@/types/policy'

function CommunicationBody({
  chat,
  channelChat,
  message,
}: {
  chat?: ChatConfig
  channelChat?: ChannelChatConfig
  message?: MessageConfig
}) {
  const { t } = useTranslation()

  return (
    <div className="grid gap-3 sm:grid-cols-3">
      {/* Chat */}
      {chat && (
        <div className="space-y-2.5 rounded-lg border border-slate-200 p-3">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            {t('policy-chat')}
          </h4>
          <div className="space-y-1.5">
            <SettingRow
              label={t('policy-chat-secret')}
              value={<PermissionBadge allowed={chat.secret} />}
            />
            <SettingRow
              label={t('policy-chat-constraint')}
              value={<PermissionBadge allowed={chat.constraint} />}
            />
            <SettingRow
              label={t('policy-chat-edit-time-limit')}
              value={
                <span className="font-mono text-xs text-slate-700">{chat.edit_time_limit}</span>
              }
            />
          </div>
        </div>
      )}

      {/* Channel Chat */}
      {channelChat && (
        <div className="space-y-2.5 rounded-lg border border-slate-200 p-3">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            {t('policy-channel-chat')}
          </h4>
          <div className="space-y-1.5">
            <SettingRow
              label={t('policy-channel-constraint')}
              value={<PermissionBadge allowed={channelChat.constraint} />}
            />
            <SettingRow
              label={t('policy-channel-edit-time-limit')}
              value={
                <span className="font-mono text-xs text-slate-700">
                  {channelChat.edit_time_limit}
                </span>
              }
            />
            <SettingRow
              label={t('policy-channel-retrieve-type')}
              value={
                <span className="font-mono text-xs text-slate-700">
                  {channelChat.retrieve_type}
                </span>
              }
            />
          </div>
        </div>
      )}

      {/* Message */}
      {message && (
        <div className="space-y-2.5 rounded-lg border border-slate-200 p-3">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            {t('policy-message')}
          </h4>
          <div className="space-y-1.5">
            <SettingRow
              label={t('policy-message-constraint')}
              value={<PermissionBadge allowed={message.constraint} />}
            />
          </div>
        </div>
      )}
    </div>
  )
}

export default CommunicationBody
