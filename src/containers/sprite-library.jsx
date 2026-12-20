import bindAll from 'lodash.bindall';
import PropTypes from 'prop-types';
import React from 'react';
import {injectIntl, intlShape, defineMessages} from 'react-intl';
import VM from 'scratch-vm';

import spriteLibraryContent from '../lib/libraries/sprites.json';
import randomizeSpritePosition from '../lib/randomize-sprite-position';
import spriteTags from '../lib/libraries/sprite-tags';

import LibraryComponent from '../components/library/library.jsx';

const messages = defineMessages({
    libraryTitle: {
        defaultMessage: 'Choose a Sprite',
        description: 'Heading for the sprite library',
        id: 'gui.spriteLibrary.chooseASprite'
    }
});

class SpriteLibrary extends React.PureComponent {
    constructor (props) {
        super(props);
        bindAll(this, [
            'handleItemSelect'
        ]);
    }
    /*handleItemSelect (item) {
        // Randomize position of library sprite
        randomizeSpritePosition(item);
        this.props.vm.addSprite(JSON.stringify(item)).then(() => {
            this.props.onActivateBlocksTab();
        });
    }*/
    handleItemSelect (item) {
    //console.log('1. 點選的角色資料:', item);
    const storage = this.props.vm.runtime.storage;
    //console.log('2. storage 狀態:', storage, 'webStores數量:', storage && storage.webHelper && storage.webHelper.stores.length);

    if (item.costumes && item.costumes[0]) {
        const c = item.costumes[0];
        //console.log('3. 開始測試 storage.load:', c.assetId, c.dataFormat);
        /*storage.load(storage.AssetType.ImageVector, c.assetId, c.dataFormat)
            .then(asset => console.log('4. storage.load 成功:', asset))
            .catch(err => console.error('4. storage.load 失敗:', err));*/
    }

    randomizeSpritePosition(item);
    this.props.vm.addSprite(JSON.stringify(item))
        .then(() => {
            //console.log('5. 新增角色成功');
            this.props.onActivateBlocksTab();
        })
        .catch(err => {
            //console.error('5. 新增角色失敗:', err);
        });
    }
    render () {
        return (
            <LibraryComponent
                data={spriteLibraryContent}
                id="spriteLibrary"
                tags={spriteTags}
                title={this.props.intl.formatMessage(messages.libraryTitle)}
                onItemSelected={this.handleItemSelect}
                onRequestClose={this.props.onRequestClose}
            />
        );
    }
}

SpriteLibrary.propTypes = {
    intl: intlShape.isRequired,
    onActivateBlocksTab: PropTypes.func.isRequired,
    onRequestClose: PropTypes.func,
    vm: PropTypes.instanceOf(VM).isRequired
};

export default injectIntl(SpriteLibrary);
